/* eslint-disable no-console */
import { db } from "./index";
import {
  venues,
  courses,
  holes,
  scoringTypes,
  events,
  players,
  eventResults,
  rounds,
  user,
  account,
} from "./schema";
import { sql } from "drizzle-orm";
import crypto from "node:crypto";

function hashPassword(pw: string) {
  // Match better-auth's default scrypt format isn't trivial here.
  // Instead we delegate sign-up via the API at runtime; for the seeded admin
  // we'll insert into better-auth tables directly only if you have a hash.
  // Easier path: leave admin sign-up to the user via /sign-up, then promote
  // via the seed flag. So we DO NOT hash anything here.
  return pw;
}

async function reset() {
  // wipe domain tables (sqlite cascades may not all be set up)
  await db.delete(eventResults);
  await db.delete(rounds);
  await db.delete(events);
  await db.delete(players);
  await db.delete(holes);
  await db.delete(courses);
  await db.delete(venues);
  await db.delete(scoringTypes);
}

async function main() {
  console.log("Seeding…");
  await reset();

  // Scoring types
  const [stroke] = await db
    .insert(scoringTypes)
    .values([{ name: "Stroke" }, { name: "Stableford" }, { name: "Match" }])
    .returning();

  // Venues
  const [royalOutback] = await db
    .insert(venues)
    .values({ name: "Royal Outback Golf Club", location: "Alice Springs, NT" })
    .returning();
  const [moonahLinks] = await db
    .insert(venues)
    .values({ name: "Moonah Links", location: "Mornington Peninsula, VIC" })
    .returning();
  const [barnbougle] = await db
    .insert(venues)
    .values({ name: "Barnbougle Dunes", location: "Bridport, TAS" })
    .returning();

  // Courses
  const [outbackCourse] = await db
    .insert(courses)
    .values({
      venueId: royalOutback.id,
      name: "The Red Sands Course",
      par: 72,
      courseRating: 73.4,
      bogeyRating: 96.2,
      slopeRating: 138,
    })
    .returning();
  const [moonahCourse] = await db
    .insert(courses)
    .values({
      venueId: moonahLinks.id,
      name: "Open Course",
      par: 72,
      courseRating: 74.1,
      bogeyRating: 97.0,
      slopeRating: 142,
    })
    .returning();
  const [barnCourse] = await db
    .insert(courses)
    .values({
      venueId: barnbougle.id,
      name: "Dunes Course",
      par: 71,
      courseRating: 72.5,
      bogeyRating: 95.0,
      slopeRating: 135,
    })
    .returning();

  // Holes for outback course
  const pars = [4, 5, 4, 3, 4, 4, 5, 3, 4, 4, 5, 3, 4, 4, 4, 3, 5, 4]; // 72
  await db.insert(holes).values(
    pars.map((par, i) => ({
      courseId: outbackCourse.id,
      number: i + 1,
      par,
      distance: 320 + i * 12,
    })),
  );

  // Players
  const playersData = [
    { firstName: "Banjo", lastName: "Patterson", slug: "banjo-patterson", country: "AUS", handicap: 2.1, hometown: "Orange, NSW", turnedPro: 2014, bio: "Long-driving station-hand turned tour pro. Three-time Cup runner-up." },
    { firstName: "Matilda", lastName: "Waltzing", slug: "matilda-waltzing", country: "AUS", handicap: 1.5, hometown: "Bendigo, VIC", turnedPro: 2018, bio: "Reigning champion. Famous for never breaking a sweat." },
    { firstName: "Bruce", lastName: "Kookaburra", slug: "bruce-kookaburra", country: "AUS", handicap: 3.0, hometown: "Cairns, QLD", turnedPro: 2010, bio: "Veteran shot-maker. Wins on guile, not power." },
    { firstName: "Sheila", lastName: "Galah", slug: "sheila-galah", country: "AUS", handicap: 2.8, hometown: "Adelaide, SA", turnedPro: 2016, bio: "Short-game wizard from the Adelaide Hills." },
    { firstName: "Davo", lastName: "Wombat", slug: "davo-wombat", country: "AUS", handicap: 0.5, hometown: "Perth, WA", turnedPro: 2012, bio: "World #4. Power hitter, occasional sand-trap diver." },
    { firstName: "Trev", lastName: "Esky", slug: "trev-esky", country: "AUS", handicap: 4.0, hometown: "Darwin, NT", turnedPro: 2020, bio: "Rookie sensation. Carries his own clubs and a six-pack." },
  ];
  const insertedPlayers = await db.insert(players).values(playersData).returning();

  // Events: three editions
  const [evt2024] = await db
    .insert(events)
    .values({
      name: "Carpe Diem Cup 2024",
      year: 2024,
      venueId: royalOutback.id,
      scheduleDate: new Date("2024-04-11"),
      scoringTypeId: stroke.id,
      isCurrent: false,
    })
    .returning();
  const [evt2025] = await db
    .insert(events)
    .values({
      name: "Carpe Diem Cup 2025",
      year: 2025,
      venueId: moonahLinks.id,
      scheduleDate: new Date("2025-04-10"),
      scoringTypeId: stroke.id,
      isCurrent: false,
    })
    .returning();
  const [evt2026] = await db
    .insert(events)
    .values({
      name: "Carpe Diem Cup 2026",
      year: 2026,
      venueId: barnbougle.id,
      scheduleDate: new Date("2026-04-09"),
      scoringTypeId: stroke.id,
      isCurrent: true,
    })
    .returning();

  // Results helper
  async function recordResults(
    eventId: number,
    rows: { slug: string; pos: number; total: number; toPar: number; earnings: number }[],
  ) {
    for (const r of rows) {
      const p = insertedPlayers.find((x) => x.slug === r.slug)!;
      await db.insert(eventResults).values({
        eventId,
        playerId: p.id,
        position: r.pos,
        totalScore: r.total,
        toPar: r.toPar,
        earnings: r.earnings,
      });
    }
  }

  await recordResults(evt2024.id, [
    { slug: "bruce-kookaburra", pos: 1, total: 276, toPar: -12, earnings: 2700000 },
    { slug: "banjo-patterson", pos: 2, total: 278, toPar: -10, earnings: 1620000 },
    { slug: "davo-wombat", pos: 3, total: 280, toPar: -8, earnings: 1020000 },
    { slug: "matilda-waltzing", pos: 4, total: 281, toPar: -7, earnings: 720000 },
    { slug: "sheila-galah", pos: 5, total: 283, toPar: -5, earnings: 600000 },
    { slug: "trev-esky", pos: 6, total: 287, toPar: -1, earnings: 540000 },
  ]);

  await recordResults(evt2025.id, [
    { slug: "matilda-waltzing", pos: 1, total: 274, toPar: -14, earnings: 3000000 },
    { slug: "davo-wombat", pos: 2, total: 277, toPar: -11, earnings: 1800000 },
    { slug: "banjo-patterson", pos: 3, total: 279, toPar: -9, earnings: 1133000 },
    { slug: "bruce-kookaburra", pos: 4, total: 281, toPar: -7, earnings: 800000 },
    { slug: "sheila-galah", pos: 5, total: 282, toPar: -6, earnings: 666000 },
    { slug: "trev-esky", pos: 6, total: 284, toPar: -4, earnings: 600000 },
  ]);

  // Current edition (2026) — partial leaderboard
  await recordResults(evt2026.id, [
    { slug: "matilda-waltzing", pos: 1, total: 138, toPar: -6, earnings: 0 },
    { slug: "trev-esky", pos: 2, total: 139, toPar: -5, earnings: 0 },
    { slug: "davo-wombat", pos: 3, total: 140, toPar: -4, earnings: 0 },
    { slug: "banjo-patterson", pos: 4, total: 141, toPar: -3, earnings: 0 },
    { slug: "bruce-kookaburra", pos: 5, total: 143, toPar: -1, earnings: 0 },
    { slug: "sheila-galah", pos: 6, total: 145, toPar: 1, earnings: 0 },
  ]);

  // A few practice rounds for Banjo
  const banjo = insertedPlayers.find((p) => p.slug === "banjo-patterson")!;
  await db.insert(rounds).values([
    {
      playerId: banjo.id,
      courseId: outbackCourse.id,
      isPractice: true,
      totalScore: 74,
      playedAt: new Date("2026-04-01"),
      notes: "Wind off the desert. Fairways like concrete.",
    },
    {
      playerId: banjo.id,
      courseId: moonahCourse.id,
      isPractice: true,
      totalScore: 71,
      playedAt: new Date("2026-04-05"),
      notes: "Putting fell into place on the back nine.",
    },
    {
      playerId: banjo.id,
      courseId: barnCourse.id,
      isPractice: true,
      totalScore: 73,
      playedAt: new Date("2026-04-07"),
      notes: "Pre-tournament shake-out.",
    },
  ]);

  // Promote any existing user with email passed via PROMOTE_EMAIL to admin
  const promote = process.env.PROMOTE_EMAIL;
  if (promote) {
    const r = await db
      .update(user)
      .set({ role: "admin" })
      .where(sql`${user.email} = ${promote}`)
      .returning();
    console.log(`Promoted ${r.length} user(s) to admin.`);
  }

  console.log("Done.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
