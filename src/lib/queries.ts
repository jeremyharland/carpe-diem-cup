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
      count: sql<number>`COUNT(*)`,
      avgScore: sql<number>`AVG(${rounds.totalScore})`,
      bestScore: sql<number>`MIN(${rounds.totalScore})`,
    })
    .from(rounds)
    .where(and(eq(rounds.playerId, playerId), eq(rounds.isPractice, true)));
  return row;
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
