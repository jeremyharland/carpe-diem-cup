import { createServerFn } from "@tanstack/react-start";
import { notFound } from "@tanstack/react-router";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { courses, rounds, venues } from "@/db/schema";
import { serverEnv } from "@/env";
import {
  getAllEventsByYearDesc,
  getAllPlayers,
  getChampionsByYear,
  getCourseById,
  getCourseHoleStats,
  getCoursesWithVenue,
  getCurrentEvent,
  getEventByYear,
  getEventLeaderboard,
  getPlayerBySlug,
  getPlayerCareerResults,
  getPlayerHoleStats,
  getPlayerPracticeRounds,
  getPlayerPracticeStats,
  getPlayerScorecard,
} from "@/server/queries";
import { getSession } from "@/server/session";

/** Which sign-in methods the server is configured for. */
export const fetchAuthProviders = createServerFn({ method: "GET" }).handler(() => ({
  google: Boolean(serverEnv.GOOGLE_CLIENT_ID && serverEnv.GOOGLE_CLIENT_SECRET),
}));

/** Session shape shared with the client for nav/UI purposes only. */
export const fetchViewer = createServerFn({ method: "GET" }).handler(async () => {
  const session = await getSession();
  if (!session) return null;
  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role: session.user.role,
  };
});

export const fetchHome = createServerFn({ method: "GET" }).handler(async () => {
  const [current, events] = await Promise.all([
    getCurrentEvent(),
    getAllEventsByYearDesc(),
  ]);
  return {
    current: current ?? null,
    past: events.filter((e) => !e.isCurrent).slice(0, 4),
  };
});

export const fetchCurrentEvent = createServerFn({ method: "GET" }).handler(
  async () => (await getCurrentEvent()) ?? null,
);

export const fetchCurrentLeaderboard = createServerFn({ method: "GET" }).handler(
  async () => {
    const current = await getCurrentEvent();
    if (!current) return { current: null, rows: [] };
    return { current, rows: await getEventLeaderboard(current.events.id) };
  },
);

export const fetchEditions = createServerFn({ method: "GET" }).handler(() =>
  getAllEventsByYearDesc(),
);

export const fetchEditionByYear = createServerFn({ method: "GET" })
  .validator(z.object({ year: z.number().int() }))
  .handler(async ({ data }) => {
    const event = await getEventByYear(data.year);
    if (!event) throw notFound();
    return { event, rows: await getEventLeaderboard(event.events.id) };
  });

export const fetchPlayers = createServerFn({ method: "GET" }).handler(() =>
  getAllPlayers(),
);

export const fetchPlayerProfile = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().min(1) }))
  .handler(async ({ data }) => {
    const player = await getPlayerBySlug(data.slug);
    if (!player) throw notFound();
    const [career, practice, practiceStats, holeStats] = await Promise.all([
      getPlayerCareerResults(player.id),
      getPlayerPracticeRounds(player.id),
      getPlayerPracticeStats(player.id),
      getPlayerHoleStats(player.id),
    ]);
    return { player, career, practice, practiceStats, holeStats };
  });

export const fetchRoundScorecard = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().min(1), roundId: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const player = await getPlayerBySlug(data.slug);
    if (!player) throw notFound();

    const [round] = await db
      .select({
        id: rounds.id,
        playerId: rounds.playerId,
        isPractice: rounds.isPractice,
        totalScore: rounds.totalScore,
        playedAt: rounds.playedAt,
        notes: rounds.notes,
        courseName: courses.name,
        coursePar: courses.par,
        venueName: venues.name,
      })
      .from(rounds)
      .innerJoin(courses, eq(rounds.courseId, courses.id))
      .leftJoin(venues, eq(courses.venueId, venues.id))
      .where(eq(rounds.id, data.roundId))
      .limit(1);

    if (!round || round.playerId !== player.id) throw notFound();

    return { player, round, card: await getPlayerScorecard(data.roundId) };
  });

export const fetchCourses = createServerFn({ method: "GET" }).handler(() =>
  getCoursesWithVenue(),
);

export const fetchCourseDetail = createServerFn({ method: "GET" })
  .validator(z.object({ courseId: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const course = await getCourseById(data.courseId);
    if (!course) throw notFound();
    return { course, holes: await getCourseHoleStats(data.courseId) };
  });

export const fetchChampions = createServerFn({ method: "GET" }).handler(() =>
  getChampionsByYear(),
);
