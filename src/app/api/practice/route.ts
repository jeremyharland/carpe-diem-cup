import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { players, rounds } from "@/db/schema";
import { getSession } from "@/lib/session";
import { and, desc, eq } from "drizzle-orm";

const PracticeBody = z.object({
  courseId: z.coerce.number().int().positive(),
  totalScore: z.coerce.number().int().min(18).max(200),
  playedAt: z.string(), // ISO
  notes: z.string().max(500).optional(),
});

async function getCallerPlayer(userId: string) {
  const [p] = await db.select().from(players).where(eq(players.userId, userId)).limit(1);
  return p;
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const player = await getCallerPlayer(session.user.id);
  if (!player) return NextResponse.json({ rounds: [] });
  const rs = await db
    .select()
    .from(rounds)
    .where(and(eq(rounds.playerId, player.id), eq(rounds.isPractice, true)))
    .orderBy(desc(rounds.playedAt));
  return NextResponse.json({ rounds: rs });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const parsed = PracticeBody.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "BAD_REQUEST", issues: parsed.error.issues }, { status: 400 });
  }
  const player = await getCallerPlayer(session.user.id);
  if (!player) {
    return NextResponse.json(
      { error: "NO_PLAYER", message: "No player profile linked to your account. Ask an admin to link one." },
      { status: 400 },
    );
  }
  const [inserted] = await db
    .insert(rounds)
    .values({
      playerId: player.id,
      courseId: parsed.data.courseId,
      isPractice: true,
      totalScore: parsed.data.totalScore,
      playedAt: new Date(parsed.data.playedAt),
      notes: parsed.data.notes,
    })
    .returning();
  return NextResponse.json({ round: inserted }, { status: 201 });
}
