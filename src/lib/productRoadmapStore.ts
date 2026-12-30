import { randomBytes, createHash, timingSafeEqual } from "node:crypto";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  UpdateCommand,
  DeleteCommand,
} from "@aws-sdk/lib-dynamodb";
import type { Roadmap } from "./productRoadmap";
const table = process.env.GALLERY_TABLE || "";
const doc = DynamoDBDocumentClient.from(
  new DynamoDBClient({ region: process.env.PHOTOS_REGION || "us-east-1" }),
  { marshallOptions: { removeUndefinedValues: true } },
);
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const token = () => randomBytes(32).toString("base64url");
const key = (id: string) => ({ pk: "PRODUCT_ROADMAP", sk: id });
export const tokenPattern = /^[A-Za-z0-9_-]{43}$/;
export const configured = () => !!table;
export type RecordData = {
  id: string;
  editHash: string;
  roadmap: Roadmap;
  revision: number;
  updatedAt: string;
};
export function canEdit(record: RecordData, editKey: string) {
  return (
    tokenPattern.test(editKey) &&
    timingSafeEqual(
      Buffer.from(record.editHash, "hex"),
      Buffer.from(hash(editKey), "hex"),
    )
  );
}
export function isConditional(e: unknown) {
  return (e as { name?: string })?.name === "ConditionalCheckFailedException";
}
export async function readRoadmap(id: string): Promise<RecordData | null> {
  const r = await doc.send(
    new GetCommand({ TableName: table, Key: key(id), ConsistentRead: true }),
  );
  return (r.Item as RecordData) || null;
}
// One bounded global counter and per-client counters (reused across days). This is
// an abuse/cost guard, not a guarantee against distributed denial of service.
async function takeSlot(scope: string, limit: number) {
  const day = new Date().toISOString().slice(0, 10),
    Key = { pk: "PRODUCT_ROADMAP_LIMIT", sk: scope };
  try {
    await doc.send(
      new UpdateCommand({
        TableName: table,
        Key,
        UpdateExpression: "SET #day=:day, #count=:one",
        ConditionExpression: "attribute_not_exists(#day) OR #day <> :day",
        ExpressionAttributeNames: { "#day": "day", "#count": "count" },
        ExpressionAttributeValues: { ":day": day, ":one": 1 },
      }),
    );
    return true;
  } catch (e) {
    if (!isConditional(e)) throw e;
  }
  try {
    await doc.send(
      new UpdateCommand({
        TableName: table,
        Key,
        UpdateExpression: "ADD #count :one",
        ConditionExpression: "#day = :day AND #count < :limit",
        ExpressionAttributeNames: { "#day": "day", "#count": "count" },
        ExpressionAttributeValues: { ":day": day, ":one": 1, ":limit": limit },
      }),
    );
    return true;
  } catch (e) {
    if (!isConditional(e)) throw e;
    return false;
  }
}
export async function allowCreate(ip: string) {
  return (
    (await takeSlot("global", 200)) &&
    (await takeSlot("client:" + hash(ip).slice(0, 32), 12))
  );
}
export async function createRoadmap(roadmap: Roadmap) {
  const id = token(),
    editKey = token();
  const record: RecordData = {
    id,
    editHash: hash(editKey),
    roadmap,
    revision: 1,
    updatedAt: new Date().toISOString(),
  };
  await doc.send(
    new PutCommand({
      TableName: table,
      Item: { ...key(id), ...record },
      ConditionExpression: "attribute_not_exists(pk)",
    }),
  );
  return { id, editKey, revision: 1, updatedAt: record.updatedAt };
}
export async function updateRoadmap(
  id: string,
  editKey: string,
  revision: number,
  roadmap: Roadmap,
) {
  const updatedAt = new Date().toISOString();
  await doc.send(
    new UpdateCommand({
      TableName: table,
      Key: key(id),
      UpdateExpression: "SET roadmap=:roadmap, revision=:next, updatedAt=:now",
      ConditionExpression: "editHash=:hash AND revision=:previous",
      ExpressionAttributeValues: {
        ":roadmap": roadmap,
        ":next": revision + 1,
        ":now": updatedAt,
        ":hash": hash(editKey),
        ":previous": revision,
      },
    }),
  );
  return { revision: revision + 1, updatedAt };
}
export async function deleteRoadmap(
  id: string,
  editKey: string,
  revision: number,
) {
  await doc.send(
    new DeleteCommand({
      TableName: table,
      Key: key(id),
      ConditionExpression: "editHash=:hash AND revision=:revision",
      ExpressionAttributeValues: {
        ":hash": hash(editKey),
        ":revision": revision,
      },
    }),
  );
}
