import { NextResponse } from "next/server";
import { z } from "zod";
import { roadmapSchema, publicRoadmap } from "@/lib/productRoadmap";
import {
  allowCreate,
  canEdit,
  configured,
  createRoadmap,
  deleteRoadmap,
  isConditional,
  readRoadmap,
  tokenPattern,
  updateRoadmap,
} from "@/lib/productRoadmapStore";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const token = z.string().regex(tokenPattern),
  revision = z
    .number()
    .int()
    .positive()
    .max(Number.MAX_SAFE_INTEGER - 1);
const input = z.discriminatedUnion("action", [
  z.object({ action: z.literal("create"), roadmap: roadmapSchema }),
  z.object({ action: z.literal("read"), id: token, editKey: token.optional() }),
  z.object({
    action: z.literal("save"),
    id: token,
    editKey: token,
    revision,
    roadmap: roadmapSchema,
  }),
  z.object({
    action: z.literal("delete"),
    id: token,
    editKey: token,
    revision,
  }),
]);
const respond = (value: unknown, status = 200) =>
  NextResponse.json(value, {
    status,
    headers: {
      "Cache-Control": "no-store, private",
      "X-Robots-Tag": "noindex, nofollow",
      "Referrer-Policy": "no-referrer",
    },
  });
// Limit size while reading instead of trusting a client-provided Content-Length.
async function boundedBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");
  let size = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 120_000) {
      await reader.cancel();
      throw new Error("Body too large");
    }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
export async function POST(request: Request) {
  if (!configured())
    return respond(
      {
        error:
          "Living copies are not configured here. You can still edit and export a PDF.",
      },
      503,
    );
  let raw: unknown;
  try {
    raw = await boundedBody(request);
  } catch {
    return respond(
      { error: "Invalid or oversized roadmap (120 KB max)." },
      400,
    );
  }
  const parsed = input.safeParse(raw);
  if (!parsed.success)
    return respond(
      {
        error:
          "Check the roadmap fields and item links. Dates must be valid and field lengths limited.",
      },
      400,
    );
  const body = parsed.data;
  try {
    if (body.action === "create") {
      // The global cap remains in place even if a proxy header is unreliable.
      const ip = (request.headers.get("x-forwarded-for") || "unknown")
        .split(",")[0]
        .trim()
        .slice(0, 128);
      if (!(await allowCreate(ip)))
        return respond(
          {
            error:
              "New living copies are temporarily limited. Try again tomorrow or export a PDF.",
          },
          429,
        );
      return respond(await createRoadmap(body.roadmap), 201);
    }
    const record = await readRoadmap(body.id);
    if (!record)
      return respond(
        { error: "This living copy was not found or was deleted." },
        404,
      );
    if (body.action === "read")
      return respond({
        roadmap:
          body.editKey && canEdit(record, body.editKey)
            ? roadmapSchema.parse(record.roadmap)
            : publicRoadmap(roadmapSchema.parse(record.roadmap)),
        revision: record.revision,
        updatedAt: record.updatedAt,
        canEdit: !!body.editKey && canEdit(record, body.editKey),
      });
    if (!canEdit(record, body.editKey))
      return respond(
        { error: "The edit link is required to change this roadmap." },
        403,
      );
    if (body.revision !== record.revision)
      return respond(
        {
          error: "A newer revision exists. Your changes have not been saved.",
          revision: record.revision,
        },
        409,
      );
    if (body.action === "delete") {
      await deleteRoadmap(body.id, body.editKey, body.revision);
      return respond({ ok: true });
    }
    return respond(
      await updateRoadmap(body.id, body.editKey, body.revision, body.roadmap),
    );
  } catch (e) {
    if (isConditional(e))
      return respond(
        { error: "A newer revision exists. Your changes have not been saved." },
        409,
      );
    console.error("Product roadmap request failed");
    return respond(
      {
        error:
          "Could not reach living-copy storage. Your current draft is still here.",
      },
      503,
    );
  }
}
