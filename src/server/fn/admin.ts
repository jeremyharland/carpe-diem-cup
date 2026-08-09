import { createServerFn } from "@tanstack/react-start";
import { notFound } from "@tanstack/react-router";
import { z } from "zod";
import { and, desc, eq, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  eventResults,
  events,
  players,
  rounds,
  user,
  venues,
} from "@/db/schema";
import { adminMiddleware } from "@/server/middleware";

// ---------------------------------------------------------------- dashboard

export const fetchAdminOverview = createServerFn({ method: "GET" })
  .middleware([adminMiddleware])
  .handler(async () => {
    const [[users], [playerRows], [eventRows], [roundRows]] = await Promise.all([
      db.select({ count: sql<number>`COUNT(*)` }).from(user),
      db.select({ count: sql<number>`COUNT(*)` }).from(players),
      db.select({ count: sql<number>`COUNT(*)` }).from(events),
      db.select({ count: sql<number>`COUNT(*)` }).from(rounds),
    ]);
    const unlinked = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(players)
      .where(sql`${players.userId} IS NULL`);
    return {
      users: Number(users.count),
      players: Number(playerRows.count),
      events: Number(eventRows.count),
      rounds: Number(roundRows.count),
      unlinkedPlayers: Number(unlinked[0].count),
    };
  });

// ------------------------------------------------------------------ players

export const fetchAdminPlayers = createServerFn({ method: "GET" })
  .middleware([adminMiddleware])
  .handler(async () =>
    db
      .select({
        id: players.id,
        firstName: players.firstName,
        lastName: players.lastName,
        slug: players.slug,
        country: players.country,
        handicap: players.handicap,
        hometown: players.hometown,
        photoUrl: players.photoUrl,
        userId: players.userId,
        userEmail: user.email,
      })
      .from(players)
      .leftJoin(user, eq(players.userId, user.id))
      .orderBy(players.lastName, players.firstName),
  );

export const fetchUserOptions = createServerFn({ method: "GET" })
  .middleware([adminMiddleware])
  .handler(async () =>
    db
      .select({ id: user.id, name: user.name, email: user.email })
      .from(user)
      .orderBy(user.email),
  );

export const fetchAdminPlayer = createServerFn({ method: "GET" })
  .middleware([adminMiddleware])
  .validator(z.object({ playerId: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const [player] = await db
      .select()
      .from(players)
      .where(eq(players.id, data.playerId))
      .limit(1);
    if (!player) throw notFound();

    const [career, users] = await Promise.all([
      db
        .select({
          eventId: events.id,
          year: events.year,
          eventName: events.name,
          position: eventResults.position,
          totalScore: eventResults.totalScore,
          toPar: eventResults.toPar,
          earnings: eventResults.earnings,
        })
        .from(eventResults)
        .innerJoin(events, eq(eventResults.eventId, events.id))
        .where(eq(eventResults.playerId, data.playerId))
        .orderBy(desc(events.year)),
      db
        .select({ id: user.id, name: user.name, email: user.email })
        .from(user)
        .orderBy(user.email),
    ]);

    const [roundCount] = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(rounds)
      .where(eq(rounds.playerId, data.playerId));

    return { player, career, users, roundCount: Number(roundCount.count) };
  });

const PlayerFields = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers and hyphens"),
  country: z.string().min(1).max(3).default("AUS"),
  handicap: z.number().min(-10).max(54),
  hometown: z.string().max(120).nullable(),
  turnedPro: z.number().int().min(1900).max(2200).nullable(),
  photoUrl: z.url("Photo must be a URL").nullable().or(z.literal("")),
  bio: z.string().max(4000).nullable(),
  userId: z.string().nullable(),
});

function normalise(data: z.infer<typeof PlayerFields>) {
  return {
    ...data,
    photoUrl: data.photoUrl ? data.photoUrl : null,
    hometown: data.hometown || null,
    bio: data.bio || null,
    userId: data.userId || null,
  };
}

export const createPlayer = createServerFn({ method: "POST" })
  .middleware([adminMiddleware])
  .validator(PlayerFields)
  .handler(async ({ data }) => {
    const values = normalise(data);
    const [clash] = await db
      .select({ id: players.id })
      .from(players)
      .where(eq(players.slug, values.slug))
      .limit(1);
    if (clash) throw new Error(`Slug "${values.slug}" is already taken.`);

    if (values.userId) await detachUserFromPlayers(values.userId);
    const [created] = await db.insert(players).values(values).returning();
    return created;
  });

export const updatePlayer = createServerFn({ method: "POST" })
  .middleware([adminMiddleware])
  .validator(PlayerFields.extend({ id: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const { id, ...rest } = data;
    const values = normalise(rest);

    const [clash] = await db
      .select({ id: players.id })
      .from(players)
      .where(and(eq(players.slug, values.slug), ne(players.id, id)))
      .limit(1);
    if (clash) throw new Error(`Slug "${values.slug}" is already taken.`);

    if (values.userId) await detachUserFromPlayers(values.userId, id);
    const [updated] = await db
      .update(players)
      .set(values)
      .where(eq(players.id, id))
      .returning();
    if (!updated) throw notFound();
    return updated;
  });

export const deletePlayer = createServerFn({ method: "POST" })
  .middleware([adminMiddleware])
  .validator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const [used] = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(rounds)
      .where(eq(rounds.playerId, data.id));
    if (Number(used.count) > 0) {
      throw new Error("This player has rounds recorded — remove those first.");
    }
    await db.delete(eventResults).where(eq(eventResults.playerId, data.id));
    await db.delete(players).where(eq(players.id, data.id));
    return { ok: true };
  });

/** A user account may back at most one player profile. */
async function detachUserFromPlayers(userId: string, keepPlayerId?: number) {
  await db
    .update(players)
    .set({ userId: null })
    .where(
      keepPlayerId
        ? and(eq(players.userId, userId), ne(players.id, keepPlayerId))
        : eq(players.userId, userId),
    );
}

// -------------------------------------------------------------------- users

export const fetchAdminUsers = createServerFn({ method: "GET" })
  .middleware([adminMiddleware])
  .handler(async () => {
    const users = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        playerId: players.id,
        playerFirstName: players.firstName,
        playerLastName: players.lastName,
      })
      .from(user)
      .leftJoin(players, eq(players.userId, user.id))
      .orderBy(user.email);

    const playerOptions = await db
      .select({ id: players.id, firstName: players.firstName, lastName: players.lastName })
      .from(players)
      .orderBy(players.lastName);

    return { users, playerOptions };
  });

export const setUserRole = createServerFn({ method: "POST" })
  .middleware([adminMiddleware])
  .validator(z.object({ userId: z.string().min(1), role: z.enum(["user", "admin"]) }))
  .handler(async ({ data, context }) => {
    if (data.userId === context.user.id && data.role !== "admin") {
      throw new Error("You cannot remove your own admin role.");
    }
    await db
      .update(user)
      .set({ role: data.role, updatedAt: new Date() })
      .where(eq(user.id, data.userId));
    return { ok: true };
  });

export const linkUserToPlayer = createServerFn({ method: "POST" })
  .middleware([adminMiddleware])
  .validator(
    z.object({
      userId: z.string().min(1),
      playerId: z.number().int().positive().nullable(),
    }),
  )
  .handler(async ({ data }) => {
    await detachUserFromPlayers(data.userId);
    if (data.playerId) {
      await db
        .update(players)
        .set({ userId: data.userId })
        .where(eq(players.id, data.playerId));
    }
    return { ok: true };
  });

// ------------------------------------------------------------------- events

export const fetchAdminEvents = createServerFn({ method: "GET" })
  .middleware([adminMiddleware])
  .handler(async () => {
    const editions = await db
      .select({
        id: events.id,
        name: events.name,
        year: events.year,
        scheduleDate: events.scheduleDate,
        isCurrent: events.isCurrent,
        venueId: events.venueId,
        venueName: venues.name,
      })
      .from(events)
      .leftJoin(venues, eq(events.venueId, venues.id))
      .orderBy(desc(events.year));
    const venueOptions = await db.select().from(venues).orderBy(venues.name);
    return { editions, venues: venueOptions };
  });

export const createEvent = createServerFn({ method: "POST" })
  .middleware([adminMiddleware])
  .validator(
    z.object({
      name: z.string().min(1),
      year: z.number().int().min(1900).max(2200),
      venueId: z.number().int().positive(),
      scheduleDate: z.string().min(1),
      isCurrent: z.boolean(),
    }),
  )
  .handler(async ({ data }) => {
    if (data.isCurrent) await db.update(events).set({ isCurrent: false });
    const [created] = await db
      .insert(events)
      .values({ ...data, scheduleDate: new Date(data.scheduleDate) })
      .returning();
    return created;
  });

export const setCurrentEvent = createServerFn({ method: "POST" })
  .middleware([adminMiddleware])
  .validator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ data }) => {
    await db.update(events).set({ isCurrent: false }).where(ne(events.id, data.id));
    await db.update(events).set({ isCurrent: true }).where(eq(events.id, data.id));
    return { ok: true };
  });

// ------------------------------------------------------------------ results

export const fetchAdminResults = createServerFn({ method: "GET" })
  .middleware([adminMiddleware])
  .validator(z.object({ eventId: z.number().int().nonnegative() }))
  .handler(async ({ data }) => {
    const editions = await db
      .select({ id: events.id, name: events.name, year: events.year })
      .from(events)
      .orderBy(desc(events.year));
    const playerOptions = await db
      .select({ id: players.id, firstName: players.firstName, lastName: players.lastName })
      .from(players)
      .orderBy(players.lastName);

    const eventId = data.eventId || editions[0]?.id;
    const standings = eventId
      ? await db
          .select({
            id: eventResults.id,
            position: eventResults.position,
            totalScore: eventResults.totalScore,
            toPar: eventResults.toPar,
            earnings: eventResults.earnings,
            playerId: eventResults.playerId,
            firstName: players.firstName,
            lastName: players.lastName,
          })
          .from(eventResults)
          .innerJoin(players, eq(eventResults.playerId, players.id))
          .where(eq(eventResults.eventId, eventId))
          .orderBy(eventResults.position)
      : [];

    return { editions, playerOptions, eventId: eventId ?? null, standings };
  });

export const createResult = createServerFn({ method: "POST" })
  .middleware([adminMiddleware])
  .validator(
    z.object({
      eventId: z.number().int().positive(),
      playerId: z.number().int().positive(),
      position: z.number().int().positive(),
      totalScore: z.number().int(),
      toPar: z.number().int(),
      earnings: z.number().int().nullable(),
    }),
  )
  .handler(async ({ data }) => {
    const [created] = await db.insert(eventResults).values(data).returning();
    return created;
  });

export const deleteResult = createServerFn({ method: "POST" })
  .middleware([adminMiddleware])
  .validator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ data }) => {
    await db.delete(eventResults).where(eq(eventResults.id, data.id));
    return { ok: true };
  });
