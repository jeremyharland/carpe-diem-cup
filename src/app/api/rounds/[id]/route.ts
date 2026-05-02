import { NextResponse } from "next/server";
import { db } from "@/db";
import { rounds, scores, holes, players } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/session";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const idNum = Number(id);
  if (!Number.isFinite(idNum)) return NextResponse.json({ error: "BAD_ID" }, { status: 400 });
  const [round] = await db.select().from(rounds).where(eq(rounds.id, idNum)).limit(1);
  if (!round) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  const rows = await db
    .select({
      holeNumber: holes.number,
      holePar: holes.par,
      holeDistance: holes.distance,
      score: scores.score,
      putts: scores.putts,
      fairwayHit: scores.fairwayHit,
      girHit: scores.girHit,
    })
    .from(scores)
    .innerJoin(holes, eq(scores.holeId, holes.id))
    .where(eq(scores.roundId, idNum))
    .orderBy(holes.number);
  return NextResponse.json({ round, scores: rows });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const { id } = await params;
  const [r] = await db.select().from(rounds).where(eq(rounds.id, Number(id))).limit(1);
  if (!r) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  const [p] = await db.select().from(players).where(eq(players.id, r.playerId)).limit(1);
  const role = (session.user as { role?: string }).role;
  if (p?.userId !== session.user.id && role !== "admin") {
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }
  await db.delete(rounds).where(eq(rounds.id, Number(id)));
  return NextResponse.json({ ok: true });
}
