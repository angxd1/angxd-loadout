import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { App } from "aws-cdk-lib";
import { Match, Template } from "aws-cdk-lib/assertions";
import { GUARDS, LoadoutStack } from "../lib/loadout-stack.js";

function synth(alertEmail?: string) {
  const app = new App();
  const stack = new LoadoutStack(app, "Test", {
    allowedOrigins: ["https://angad-portfolio1.vercel.app"],
    missionSlugs: ["dextera"],
    alertEmail,
    budgetLimitUsd: 1,
  });
  return Template.fromStack(stack);
}

describe("LoadoutStack", () => {
  const t = synth("alerts@example.com");

  it("uses on-demand DynamoDB with throughput ceilings and TTL", () => {
    t.hasResourceProperties("AWS::DynamoDB::GlobalTable", {
      BillingMode: "PAY_PER_REQUEST",
      WriteOnDemandThroughputSettings: { MaxWriteRequestUnits: GUARDS.maxWriteUnits },
      TimeToLiveSpecification: { AttributeName: "ttl", Enabled: true },
    });
  });

  it("throttles the API stage and the lobby route", () => {
    t.hasResourceProperties("AWS::ApiGatewayV2::Stage", {
      DefaultRouteSettings: { ThrottlingRateLimit: GUARDS.stageRate, ThrottlingBurstLimit: GUARDS.stageBurst },
      RouteSettings: { "POST /lobby": { ThrottlingRateLimit: GUARDS.lobbyRate, ThrottlingBurstLimit: GUARDS.lobbyBurst } },
    });
  });

  it("locks CORS to the production origin", () => {
    t.hasResourceProperties("AWS::ApiGatewayV2::Api", {
      CorsConfiguration: Match.objectLike({ AllowOrigins: ["https://angad-portfolio1.vercel.app"] }),
    });
  });

  it("runs a small Node 24 Lambda", () => {
    t.hasResourceProperties("AWS::Lambda::Function", { Runtime: "nodejs24.x", MemorySize: 128, Timeout: 5, Architectures: ["arm64"] });
  });

  it("creates the $1 budget and abuse alarms when an alert email is given", () => {
    t.hasResourceProperties("AWS::Budgets::Budget", { Budget: Match.objectLike({ BudgetLimit: { Amount: 1, Unit: "USD" } }) });
    t.resourceCountIs("AWS::CloudWatch::Alarm", 2);
    t.hasResourceProperties("AWS::SNS::Subscription", { Protocol: "email" });
  });

  it("exposes exactly the six documented routes", () => {
    const routes = Object.values(t.findResources("AWS::ApiGatewayV2::Route")).map((r) => (r as { Properties: { RouteKey: string } }).Properties.RouteKey);
    assert.deepEqual(routes.sort(), ["GET /lobby", "GET /presence", "GET /stats", "POST /lobby", "POST /presence/heartbeat", "POST /stats/view"]);
  });

  it("skips alerts (with a warning) when no email is given", () => {
    const bare = synth();
    bare.resourceCountIs("AWS::Budgets::Budget", 0);
  });
});
