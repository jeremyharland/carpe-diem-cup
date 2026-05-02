import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { players, rounds, scores, holes as holesTable } from "@/db/schema";
import { getSession } from "@/lib/session";
import { and, desc, eq } from "drizzle-orm";

const HoleEntry = z.object({
  holeId: z.coerce.number().int().positive(),
  score: z.coerce.number().int().min(1).max(20),
  putts: z.coerce.number().int().min(0).max(15).optional(),
  fairwayHit: z.boolean().optional(),
  girHit: z.boolean().optional(),
});

const PracticeBody = z.object({
  courseId: z.coerce.number().int().positive(),
  totalScore: z.coerce.number().int().min(18).max(200).optional(),
  playedAt: z.string(),
  notes: z.string().max(500).optional(),
  holes: z.array(HoleEntry).optional(),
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
      { error: "NO_PLAYER", message: "No player profile linked. Ask an admin to link one." },
      { status: 400 },
    );
  }

  // Compute total from hole scores if provided
  let totalScore = parsed.data.totalScore ?? 0;
  if (parsed.data.holes && parsed.data.holes.length > 0) {
    totalScore = parsed.data.holes.reduce((s, h) => s + h.score, 0);
    // Validate every hole belongs to courseId
    const courseHoles = await db
      .select()
      .from(holesTable)
      .where(eq(holesTable.courseId, parsed.data.courseId));
    const valid = new Set(courseHoles.map((h) => h.id));
    if (parsed.data.holes.some((h) => !valid.has(h.holeId))) {
      return NextResponse.json({ error: "BAD_HOLE_REF" }, { status: 400 });
    }
  }
  if (!totalScore) {
    return NextResponse.json({ error: "TOTAL_REQUIRED" }, { status: 400 });
  }

  const [inserted] = await db
    .insert(rounds)
    .values({
      playerId: player.id,
      courseId: parsed.data.courseId,
      isPractice: true,
      totalScore,
      playedAt: new Date(parsed.data.playedAt),
      notes: parsed.data.notes,
    })
    .returning();

  if (parsed.data.holes && parsed.data.holes.length > 0) {
    await db.insert(scores).values(
      parsed.data.holes.map((h) => ({
        roundId: inserted.id,
        holeId: h.holeId,
        playerId: player.id,
        score: h.score,
        putts: h.putts,
        fairwayHit: h.fairwayHit,
        girHit: h.girHit,
      })),
    );
  }

  return NextResponse.json({ round: inserted }, { status: 201 });
}
