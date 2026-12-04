import { randomBytes } from "node:crypto";
import { ConditionalCheckFailedException, DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import type { LobbyMessage, Store } from "./store.js";

/**
 * Single-table layout (pk / sk, TTL attribute `ttl`):
 *   CONFIG    / salt               the visitor-hash salt (never leaves AWS)
 *   RATE      / <bucket#id#window> fixed-window counters (expire)
 *   ONCE      / <visit#id>…        dedupe markers (expire)
 *   PRESENCE  / <visitor id>       lastSeen (expire)
 *   STATS     / visits | mission#… aggregate counters
 *   LOBBY     / <iso time#rand>    guestbook messages (expire after a year)
 */
export class DynamoStore implements Store {
  private readonly db: DynamoDBDocumentClient;
  private cachedSalt?: string;

  constructor(private readonly table: string, client = new DynamoDBClient({})) {
    this.db = DynamoDBDocumentClient.from(client);
  }

  async salt(): Promise<string> {
    if (this.cachedSalt) return this.cachedSalt;
    const got = await this.db.send(new GetCommand({ TableName: this.table, Key: { pk: "CONFIG", sk: "salt" } }));
    const existing: unknown = got.Item?.value;
    if (typeof existing === "string") return (this.cachedSalt = existing);
    const fresh = randomBytes(32).toString("hex");
    try {
      await this.db.send(
        new PutCommand({
          TableName: this.table,
          Item: { pk: "CONFIG", sk: "salt", value: fresh },
          ConditionExpression: "attribute_not_exists(pk)",
        }),
      );
      return (this.cachedSalt = fresh);
    } catch (e) {
      if (e instanceof ConditionalCheckFailedException) {
        this.cachedSalt = undefined;
        return this.salt(); // another instance won the race; use theirs
      }
      throw e;
    }
  }

  async bump(key: string, expiresAt: number): Promise<number> {
    const out = await this.db.send(
      new UpdateCommand({
        TableName: this.table,
        Key: { pk: "RATE", sk: key },
        UpdateExpression: "ADD n :one SET #ttl = if_not_exists(#ttl, :ttl)",
        ExpressionAttributeNames: { "#ttl": "ttl" },
        ExpressionAttributeValues: { ":one": 1, ":ttl": expiresAt },
        ReturnValues: "UPDATED_NEW",
      }),
    );
    return Number(out.Attributes?.n ?? 0);
  }

  async once(key: string, now: number, expiresAt: number): Promise<boolean> {
    try {
      await this.db.send(
        new PutCommand({
          TableName: this.table,
          Item: { pk: "ONCE", sk: key, ttl: expiresAt },
          // TTL deletion is lazy, so an expired marker still counts as absent.
          ConditionExpression: "attribute_not_exists(pk) OR #ttl < :now",
          ExpressionAttributeNames: { "#ttl": "ttl" },
          ExpressionAttributeValues: { ":now": now },
        }),
      );
      return true;
    } catch (e) {
      if (e instanceof ConditionalCheckFailedException) return false;
      throw e;
    }
  }

  async touchPresence(visitor: string, now: number, expiresAt: number): Promise<void> {
    await this.db.send(new PutCommand({ TableName: this.table, Item: { pk: "PRESENCE", sk: visitor, lastSeen: now, ttl: expiresAt } }));
  }

  async countPresence(since: number): Promise<number> {
    let count = 0;
    let start: Record<string, unknown> | undefined;
    do {
      const out = await this.db.send(
        new QueryCommand({
          TableName: this.table,
          KeyConditionExpression: "pk = :pk",
          FilterExpression: "lastSeen >= :since",
          ExpressionAttributeValues: { ":pk": "PRESENCE", ":since": since },
          Select: "COUNT",
          ExclusiveStartKey: start,
        }),
      );
      count += out.Count ?? 0;
      start = out.LastEvaluatedKey;
    } while (start);
    return count;
  }

  async addStat(name: string, now: number): Promise<void> {
    await this.db.send(
      new UpdateCommand({
        TableName: this.table,
        Key: { pk: "STATS", sk: name },
        UpdateExpression: "ADD n :one SET since = if_not_exists(since, :now)",
        ExpressionAttributeValues: { ":one": 1, ":now": now },
      }),
    );
  }

  async stats(): Promise<{ counts: Record<string, number>; since?: number }> {
    const out = await this.db.send(
      new QueryCommand({ TableName: this.table, KeyConditionExpression: "pk = :pk", ExpressionAttributeValues: { ":pk": "STATS" } }),
    );
    const counts: Record<string, number> = {};
    let since: number | undefined;
    for (const item of out.Items ?? []) {
      if (typeof item.sk !== "string") continue;
      counts[item.sk] = Number(item.n ?? 0);
      if (item.sk === "visits" && typeof item.since === "number") since = item.since;
    }
    return { counts, since };
  }

  async addLobby(msg: LobbyMessage, expiresAt: number): Promise<void> {
    await this.db.send(
      new PutCommand({
        TableName: this.table,
        Item: { pk: "LOBBY", sk: msg.id, name: msg.name, message: msg.message, createdAt: msg.createdAt, ttl: expiresAt },
      }),
    );
  }

  async listLobby(limit: number): Promise<LobbyMessage[]> {
    const out = await this.db.send(
      new QueryCommand({
        TableName: this.table,
        KeyConditionExpression: "pk = :pk",
        ExpressionAttributeValues: { ":pk": "LOBBY" },
        ScanIndexForward: false,
        Limit: limit,
      }),
    );
    return (out.Items ?? []).flatMap((i) =>
      typeof i.sk === "string" && typeof i.name === "string" && typeof i.message === "string" && typeof i.createdAt === "string"
        ? [{ id: i.sk, name: i.name, message: i.message, createdAt: i.createdAt }]
        : [],
    );
  }
}
