import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from "aws-lambda";
import { createApp } from "./app.js";
import { DynamoStore } from "./dynamo.js";

const list = (v: string | undefined) => (v ?? "").split(",").map((s) => s.trim()).filter(Boolean);

const app = createApp(new DynamoStore(process.env.TABLE_NAME ?? ""), {
  allowedOrigins: list(process.env.ALLOWED_ORIGINS),
  missions: list(process.env.MISSION_SLUGS),
});

/** API Gateway HTTP API (payload v2) → app → JSON response. */
export async function handler(event: APIGatewayProxyEventV2): Promise<APIGatewayProxyStructuredResultV2> {
  const body = event.body && event.isBase64Encoded ? Buffer.from(event.body, "base64").toString("utf8") : event.body;
  const res = await app({
    method: event.requestContext.http.method,
    path: event.rawPath,
    ip: event.requestContext.http.sourceIp,
    origin: event.headers.origin,
    body,
  });
  return {
    statusCode: res.status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...res.headers },
    body: JSON.stringify(res.body),
  };
}
