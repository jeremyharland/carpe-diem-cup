import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { eventResults } from "@/db/schema";
import { getSession } from "@/lib/session";
import { eq } from "drizzle-orm";

const Body = z.object({
  eventId: z.coerce.number().int(),
  playerId: z.coerce.number().int(),
  position: z.coerce.number().int(),
  totalScore: z.coerce.number().int(),
  toPar: z.coerce.number().int(),
  earnings: z.coerce.number().int().optional(),
});

async function requireAdmin() {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  if ((s.user as { role?: string }).role !== "admin")
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  return null;
}

export async function GET(req: Request) {
  const err = await requireAdmin();
  if (err) return err;
  const url = new URL(req.url);
  const eventId = Number(url.searchParams.get("eventId"));
  if (!eventId) return NextResponse.json({ results: [] });
  const rows = await db
    .select()
    .from(eventResults)
    .where(eq(eventResults.eventId, eventId))
    .orderBy(eventResults.position);
  return NextResponse.json({ results: rows });
}

export async function POST(req: Request) {
  const err = await requireAdmin();
  if (err) return err;
  const body = await req.json().catch(() => null);
  const parsed = Body.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: "BAD_REQUEST", issues: parsed.error.issues }, { status: 400 });
  const [row] = await db.insert(eventResults).values(parsed.data).returning();
  return NextResponse.json({ result: row }, { status: 201 });
}
