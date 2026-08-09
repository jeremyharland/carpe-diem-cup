import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { holes as holesTable, players, rounds, scores } from "@/db/schema";
import { getCourseHoles, getCoursesWithVenue } from "@/server/queries";
import { authMiddleware } from "@/server/middleware";

async function callerPlayer(userId: string) {
  const [p] = await db.select().from(players).where(eq(players.userId, userId)).limit(1);
  return p ?? null;
}

/** Courses + the caller's linked player + their logged practice rounds. */
export const fetchPracticeContext = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const player = await callerPlayer(context.user.id);
    const courses = await getCoursesWithVenue();
    if (!player) return { player: null, courses, rounds: [] };
    const myRounds = await db
      .select({
        id: rounds.id,
        playedAt: rounds.playedAt,
        totalScore: rounds.totalScore,
        notes: rounds.notes,
        courseId: rounds.courseId,
      })
      .from(rounds)
      .where(and(eq(rounds.playerId, player.id), eq(rounds.isPractice, true)))
      .orderBy(desc(rounds.playedAt));
    return { player, courses, rounds: myRounds };
  });

export const fetchCourseHoles = createServerFn({ method: "GET" })
  .validator(z.object({ courseId: z.number().int().positive() }))
  .handler(({ data }) => getCourseHoles(data.courseId));

const HoleEntry = z.object({
  holeId: z.number().int().positive(),
  score: z.number().int().min(1).max(20),
  putts: z.number().int().min(0).max(15).optional(),
  fairwayHit: z.boolean().optional(),
  girHit: z.boolean().optional(),
});

export const logPracticeRound = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    z.object({
      courseId: z.number().int().positive(),
      totalScore: z.number().int().min(18).max(200).optional(),
      playedAt: z.string(),
      notes: z.string().max(500).optional(),
      holes: z.array(HoleEntry).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const player = await callerPlayer(context.user.id);
    if (!player) {
      throw new Error("No player profile linked to your account. Ask an admin to link one.");
    }

    let totalScore = data.totalScore ?? 0;
    if (data.holes && data.holes.length > 0) {
      totalScore = data.holes.reduce((sum, h) => sum + h.score, 0);
      const courseHoles = await db
        .select({ id: holesTable.id })
        .from(holesTable)
        .where(eq(holesTable.courseId, data.courseId));
      const valid = new Set(courseHoles.map((h) => h.id));
      if (data.holes.some((h) => !valid.has(h.holeId))) {
        throw new Error("A hole in the scorecard does not belong to that course.");
      }
    }
    if (!totalScore) throw new Error("A total score (or hole-by-hole scores) is required.");

    const [inserted] = await db
      .insert(rounds)
      .values({
        playerId: player.id,
        courseId: data.courseId,
        isPractice: true,
        totalScore,
        playedAt: new Date(data.playedAt),
        notes: data.notes,
      })
      .returning();

    if (data.holes && data.holes.length > 0) {
      await db.insert(scores).values(
        data.holes.map((h) => ({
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

    return { round: inserted };
  });
