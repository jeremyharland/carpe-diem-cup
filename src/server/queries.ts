import { db } from "@/db";
import {
  events,
  venues,
  players,
  rounds,
  scores,
  eventResults,
  courses,
  holes,
} from "@/db/schema";
import { and, desc, eq, sql } from "drizzle-orm";

export async function getCurrentEvent() {
  const rows = await db
    .select()
    .from(events)
    .leftJoin(venues, eq(events.venueId, venues.id))
    .where(eq(events.isCurrent, true))
    .limit(1);
  return rows[0];
}

export async function getEventByYear(year: number) {
  const rows = await db
    .select()
    .from(events)
    .leftJoin(venues, eq(events.venueId, venues.id))
    .where(eq(events.year, year))
    .limit(1);
  return rows[0];
}

export async function getAllEventsByYearDesc() {
  return db
    .select({
      id: events.id,
      name: events.name,
      year: events.year,
      scheduleDate: events.scheduleDate,
      isCurrent: events.isCurrent,
      venueName: venues.name,
    })
    .from(events)
    .leftJoin(venues, eq(events.venueId, venues.id))
    .orderBy(desc(events.year));
}

export async function getEventLeaderboard(eventId: number) {
  return db
    .select({
      position: eventResults.position,
      totalScore: eventResults.totalScore,
      toPar: eventResults.toPar,
      earnings: eventResults.earnings,
      playerId: players.id,
      firstName: players.firstName,
      lastName: players.lastName,
      slug: players.slug,
      country: players.country,
    })
    .from(eventResults)
    .innerJoin(players, eq(eventResults.playerId, players.id))
    .where(eq(eventResults.eventId, eventId))
    .orderBy(eventResults.position);
}

export async function getAllPlayers() {
  return db
    .select()
    .from(players)
    .orderBy(players.lastName, players.firstName);
}

export async function getPlayerBySlug(slug: string) {
  const [p] = await db.select().from(players).where(eq(players.slug, slug)).limit(1);
  return p;
}

export async function getPlayerCareerResults(playerId: number) {
  return db
    .select({
      year: events.year,
      eventName: events.name,
      eventId: events.id,
      position: eventResults.position,
      totalScore: eventResults.totalScore,
      toPar: eventResults.toPar,
      earnings: eventResults.earnings,
    })
    .from(eventResults)
    .innerJoin(events, eq(eventResults.eventId, events.id))
    .where(eq(eventResults.playerId, playerId))
    .orderBy(desc(events.year));
}

export async function getPlayerPracticeRounds(playerId: number) {
  return db
    .select({
      id: rounds.id,
      playedAt: rounds.playedAt,
      totalScore: rounds.totalScore,
      notes: rounds.notes,
      courseName: courses.name,
      coursePar: courses.par,
    })
    .from(rounds)
    .innerJoin(courses, eq(rounds.courseId, courses.id))
    .where(and(eq(rounds.playerId, playerId), eq(rounds.isPractice, true)))
    .orderBy(desc(rounds.playedAt));
}

export async function getPlayerPracticeStats(playerId: number) {
  const [row] = await db
    .select({
      // Postgres returns COUNT as bigint and AVG as numeric, both of which
      // arrive as strings over the wire — cast so the UI gets real numbers.
      count: sql<number>`COUNT(*)::int`,
      avgScore: sql<number>`AVG(${rounds.totalScore})::float`,
      bestScore: sql<number>`MIN(${rounds.totalScore})::int`,
    })
    .from(rounds)
    .where(and(eq(rounds.playerId, playerId), eq(rounds.isPractice, true)));
  return row;
}

export async function getPlayerHoleStats(playerId: number) {
  const [row] = await db
    .select({
      holesPlayed: sql<number>`COUNT(*)::int`,
      avgPutts: sql<number>`AVG(${scores.putts})::float`,
      totalPutts: sql<number>`SUM(${scores.putts})::int`,
      fairwaysHit: sql<number>`SUM(CASE WHEN ${scores.fairwayHit} THEN 1 ELSE 0 END)::int`,
      fairwayAttempts: sql<number>`SUM(CASE WHEN ${scores.fairwayHit} IS NOT NULL THEN 1 ELSE 0 END)::int`,
      girHit: sql<number>`SUM(CASE WHEN ${scores.girHit} THEN 1 ELSE 0 END)::int`,
      girAttempts: sql<number>`SUM(CASE WHEN ${scores.girHit} IS NOT NULL THEN 1 ELSE 0 END)::int`,
      birdies: sql<number>`SUM(CASE WHEN ${scores.score} - h.par = -1 THEN 1 ELSE 0 END)::int`,
      eagles: sql<number>`SUM(CASE WHEN ${scores.score} - h.par <= -2 THEN 1 ELSE 0 END)::int`,
    })
    .from(scores)
    .innerJoin(sql`holes h`, sql`${scores.holeId} = h.id`)
    .where(eq(scores.playerId, playerId));
  return row;
}

export async function getCourseHoleStats(courseId: number) {
  return db
    .select({
      number: holes.number,
      par: holes.par,
      distance: holes.distance,
      rounds: sql<number>`COUNT(${scores.id})::int`,
      avgScore: sql<number>`AVG(${scores.score})::float`,
      avgPutts: sql<number>`AVG(${scores.putts})::float`,
      bestScore: sql<number>`MIN(${scores.score})::int`,
    })
    .from(holes)
    .leftJoin(scores, eq(scores.holeId, holes.id))
    .where(eq(holes.courseId, courseId))
    .groupBy(holes.id)
    .orderBy(holes.number);
}

export async function getCoursesWithVenue() {
  return db
    .select({
      id: courses.id,
      name: courses.name,
      par: courses.par,
      holeCount: courses.holeCount,
      slopeRating: courses.slopeRating,
      courseRating: courses.courseRating,
      venueId: courses.venueId,
      venueName: venues.name,
      venueLocation: venues.location,
    })
    .from(courses)
    .leftJoin(venues, eq(courses.venueId, venues.id))
    .orderBy(courses.name);
}

export async function getCourseById(id: number) {
  const [row] = await db
    .select({
      id: courses.id,
      name: courses.name,
      par: courses.par,
      holeCount: courses.holeCount,
      slopeRating: courses.slopeRating,
      courseRating: courses.courseRating,
      bogeyRating: courses.bogeyRating,
      venueId: courses.venueId,
      venueName: venues.name,
      venueLocation: venues.location,
    })
    .from(courses)
    .leftJoin(venues, eq(courses.venueId, venues.id))
    .where(eq(courses.id, id))
    .limit(1);
  return row;
}

export async function getChampionsByYear() {
  return db
    .select({
      year: events.year,
      eventId: events.id,
      eventName: events.name,
      isCurrent: events.isCurrent,
      venueName: venues.name,
      playerSlug: players.slug,
      firstName: players.firstName,
      lastName: players.lastName,
      country: players.country,
      totalScore: eventResults.totalScore,
      toPar: eventResults.toPar,
    })
    .from(eventResults)
    .innerJoin(events, eq(eventResults.eventId, events.id))
    .innerJoin(players, eq(eventResults.playerId, players.id))
    .leftJoin(venues, eq(events.venueId, venues.id))
    .where(eq(eventResults.position, 1))
    .orderBy(desc(events.year));
}

export async function getPlayerScorecard(roundId: number) {
  return db
    .select({
      number: holes.number,
      par: holes.par,
      distance: holes.distance,
      score: scores.score,
      putts: scores.putts,
      fairwayHit: scores.fairwayHit,
      girHit: scores.girHit,
    })
    .from(scores)
    .innerJoin(holes, eq(scores.holeId, holes.id))
    .where(eq(scores.roundId, roundId))
    .orderBy(holes.number);
}

export async function getCourses() {
  return db.select().from(courses);
}

export async function getCourseHoles(courseId: number) {
  return db.select().from(holes).where(eq(holes.courseId, courseId)).orderBy(holes.number);
}

export async function getRoundDetail(roundId: number) {
  const [round] = await db.select().from(rounds).where(eq(rounds.id, roundId)).limit(1);
  if (!round) return null;
  const scoreRows = await db
    .select()
    .from(scores)
    .innerJoin(holes, eq(scores.holeId, holes.id))
    .where(eq(scores.roundId, roundId))
    .orderBy(holes.number);
  return { round, scores: scoreRows };
}
