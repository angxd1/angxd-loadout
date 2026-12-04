import { Annotations, CfnOutput, Duration, RemovalPolicy, Stack, type StackProps } from "aws-cdk-lib";
import { CorsHttpMethod, HttpApi, HttpMethod, HttpStage, type CfnStage } from "aws-cdk-lib/aws-apigatewayv2";
import { HttpLambdaIntegration } from "aws-cdk-lib/aws-apigatewayv2-integrations";
import { CfnBudget } from "aws-cdk-lib/aws-budgets";
import { Alarm, ComparisonOperator, TreatMissingData } from "aws-cdk-lib/aws-cloudwatch";
import { SnsAction } from "aws-cdk-lib/aws-cloudwatch-actions";
import { AttributeType, Billing, TableV2 } from "aws-cdk-lib/aws-dynamodb";
import { Architecture, Runtime } from "aws-cdk-lib/aws-lambda";
import { NodejsFunction, OutputFormat } from "aws-cdk-lib/aws-lambda-nodejs";
import { LogGroup, RetentionDays } from "aws-cdk-lib/aws-logs";
import { Topic } from "aws-cdk-lib/aws-sns";
import { EmailSubscription } from "aws-cdk-lib/aws-sns-subscriptions";
import type { Construct } from "constructs";
import { fileURLToPath } from "node:url";

/**
 * Abuse/billing guardrails. Worst case with every cap saturated all day is
 * roughly $2/day, and the alarms below email long before that adds up.
 */
export const GUARDS = {
  /** API Gateway stage throttle (requests/second, burst). */
  stageRate: 10,
  stageBurst: 20,
  /** Lobby posts get their own, much lower, route throttle. */
  lobbyRate: 1,
  lobbyBurst: 3,
  /** DynamoDB on-demand ceilings (request units/second). Over this → throttled, not billed. */
  maxReadUnits: 25,
  maxWriteUnits: 25,
  /** Alarm when the API sees more than this many requests in an hour. */
  hourlyRequestAlarm: 5000,
} as const;

export type LoadoutStackProps = StackProps & {
  allowedOrigins: string[];
  missionSlugs: string[];
  /** Budget + alarm emails go here. Passed at deploy time, never committed. */
  alertEmail?: string;
  budgetLimitUsd: number;
};

export class LoadoutStack extends Stack {
  constructor(scope: Construct, id: string, props: LoadoutStackProps) {
    super(scope, id, props);

    const table = new TableV2(this, "Table", {
      partitionKey: { name: "pk", type: AttributeType.STRING },
      sortKey: { name: "sk", type: AttributeType.STRING },
      billing: Billing.onDemand({ maxReadRequestUnits: GUARDS.maxReadUnits, maxWriteRequestUnits: GUARDS.maxWriteUnits }),
      timeToLiveAttribute: "ttl",
      // Guestbook messages and counters survive a stack teardown by default.
      removalPolicy: RemovalPolicy.RETAIN,
    });

    const logGroup = new LogGroup(this, "ApiLogs", { retention: RetentionDays.ONE_WEEK, removalPolicy: RemovalPolicy.DESTROY });

    const fn = new NodejsFunction(this, "ApiFunction", {
      entry: fileURLToPath(new URL("../lambda/api/handler.ts", import.meta.url)),
      handler: "handler",
      runtime: Runtime.NODEJS_24_X,
      architecture: Architecture.ARM_64,
      memorySize: 128,
      timeout: Duration.seconds(5),
      logGroup,
      environment: {
        TABLE_NAME: table.tableName,
        ALLOWED_ORIGINS: props.allowedOrigins.join(","),
        MISSION_SLUGS: props.missionSlugs.join(","),
      },
      bundling: { format: OutputFormat.ESM, minify: true, sourceMap: false, externalModules: ["@aws-sdk/*"] },
    });
    table.grantReadWriteData(fn);

    const api = new HttpApi(this, "Api", {
      apiName: "loadout-api",
      createDefaultStage: false,
      corsPreflight: {
        allowOrigins: props.allowedOrigins,
        allowMethods: [CorsHttpMethod.GET, CorsHttpMethod.POST, CorsHttpMethod.OPTIONS],
        allowHeaders: ["content-type"],
        exposeHeaders: ["retry-after"],
        maxAge: Duration.hours(1),
      },
    });
    const stage = new HttpStage(this, "Stage", {
      httpApi: api,
      stageName: "$default",
      autoDeploy: true,
      throttle: { rateLimit: GUARDS.stageRate, burstLimit: GUARDS.stageBurst },
    });
    (stage.node.defaultChild as CfnStage).addPropertyOverride("RouteSettings", {
      "POST /lobby": { ThrottlingRateLimit: GUARDS.lobbyRate, ThrottlingBurstLimit: GUARDS.lobbyBurst },
    });

    const integration = new HttpLambdaIntegration("ApiIntegration", fn);
    const routes: Array<[string, HttpMethod]> = [
      ["/presence", HttpMethod.GET],
      ["/presence/heartbeat", HttpMethod.POST],
      ["/stats", HttpMethod.GET],
      ["/stats/view", HttpMethod.POST],
      ["/lobby", HttpMethod.GET],
      ["/lobby", HttpMethod.POST],
    ];
    for (const [path, method] of routes) api.addRoutes({ path, methods: [method], integration });

    if (props.alertEmail) {
      const topic = new Topic(this, "Alerts", { displayName: "Loadout API alerts" });
      topic.addSubscription(new EmailSubscription(props.alertEmail));
      new Alarm(this, "TrafficSpike", {
        alarmDescription: `More than ${GUARDS.hourlyRequestAlarm} API requests in an hour: likely abuse.`,
        metric: api.metricCount({ period: Duration.hours(1), statistic: "Sum" }),
        threshold: GUARDS.hourlyRequestAlarm,
        evaluationPeriods: 1,
        comparisonOperator: ComparisonOperator.GREATER_THAN_THRESHOLD,
        treatMissingData: TreatMissingData.NOT_BREACHING,
      }).addAlarmAction(new SnsAction(topic));
      new Alarm(this, "LambdaErrors", {
        alarmDescription: "The API Lambda is failing.",
        metric: fn.metricErrors({ period: Duration.minutes(15), statistic: "Sum" }),
        threshold: 10,
        evaluationPeriods: 1,
        comparisonOperator: ComparisonOperator.GREATER_THAN_THRESHOLD,
        treatMissingData: TreatMissingData.NOT_BREACHING,
      }).addAlarmAction(new SnsAction(topic));

      const subscribers = [{ subscriptionType: "EMAIL", address: props.alertEmail }];
      new CfnBudget(this, "MonthlyBudget", {
        budget: {
          budgetName: "loadout-monthly",
          budgetType: "COST",
          timeUnit: "MONTHLY",
          budgetLimit: { amount: props.budgetLimitUsd, unit: "USD" },
        },
        notificationsWithSubscribers: [
          { notification: { notificationType: "ACTUAL", comparisonOperator: "GREATER_THAN", threshold: 100, thresholdType: "PERCENTAGE" }, subscribers },
          { notification: { notificationType: "FORECASTED", comparisonOperator: "GREATER_THAN", threshold: 100, thresholdType: "PERCENTAGE" }, subscribers },
        ],
      });
    } else {
      Annotations.of(this).addWarningV2("loadout:no-alerts", "No alertEmail given: budget and abuse alarms are NOT created. Deploy with -c alertEmail=you@example.com.");
    }

    new CfnOutput(this, "ApiUrl", { value: api.apiEndpoint, description: "Set as NEXT_PUBLIC_API_URL on Vercel." });
    new CfnOutput(this, "TableName", { value: table.tableName });
  }
}
