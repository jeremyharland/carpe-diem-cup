import {
  pgTable,
  text,
  integer,
  serial,
  boolean,
  doublePrecision,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ---------- Better Auth tables ----------
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: text("role").notNull().default("user"), // "user" | "admin"
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

// ---------- Domain tables (extending user mockup) ----------
export const venues = pgTable("venues", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location"),
});

export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  venueId: integer("venue_id").notNull().references(() => venues.id),
  name: text("name").notNull(),
  holeCount: integer("hole_count").notNull().default(18),
  par: integer("par").notNull(),
  courseRating: doublePrecision("course_rating"),
  bogeyRating: doublePrecision("bogey_rating"),
  slopeRating: integer("slope_rating"),
});

export const holes = pgTable("holes", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull().references(() => courses.id),
  number: integer("number").notNull(),
  par: integer("par").notNull(),
  distance: integer("distance"),
});

export const scoringTypes = pgTable("scoring_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
});

export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  year: integer("year").notNull(),
  venueId: integer("venue_id").notNull().references(() => venues.id),
  scheduleDate: timestamp("schedule_date", { withTimezone: true }).notNull(),
  scoringTypeId: integer("scoring_type_id").references(() => scoringTypes.id),
  isCurrent: boolean("is_current").notNull().default(false),
});

export const teams = pgTable("teams", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull().references(() => events.id),
  name: text("name").notNull(),
});

export const players = pgTable(
  "players",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").references(() => user.id), // optional auth link
    teamId: integer("team_id").references(() => teams.id),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    slug: text("slug").notNull().unique(),
    handicap: doublePrecision("handicap").notNull().default(0),
    country: text("country").notNull().default("AUS"),
    bio: text("bio"),
    photoUrl: text("photo_url"),
    hometown: text("hometown"),
    turnedPro: integer("turned_pro"),
  },
  (t) => ({
    slugIdx: uniqueIndex("players_slug_idx").on(t.slug),
  }),
);

export const rounds = pgTable("rounds", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").notNull().references(() => players.id),
  courseId: integer("course_id").notNull().references(() => courses.id),
  eventId: integer("event_id").references(() => events.id), // null = practice
  roundNumber: integer("round_number"), // 1..4 for tournament rounds
  isPractice: boolean("is_practice").notNull().default(false),
  totalScore: integer("total_score").notNull(),
  playedAt: timestamp("played_at", { withTimezone: true }).notNull(),
  notes: text("notes"),
});

export const scores = pgTable("scores", {
  id: serial("id").primaryKey(),
  roundId: integer("round_id").notNull().references(() => rounds.id, { onDelete: "cascade" }),
  holeId: integer("hole_id").notNull().references(() => holes.id),
  playerId: integer("player_id").notNull().references(() => players.id),
  score: integer("score").notNull(),
  putts: integer("putts"),
  fairwayHit: boolean("fairway_hit"),
  girHit: boolean("gir_hit"), // green-in-regulation
});

// Final standings cached per event for quick leaderboards
export const eventResults = pgTable("event_results", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull().references(() => events.id),
  playerId: integer("player_id").notNull().references(() => players.id),
  position: integer("position").notNull(),
  totalScore: integer("total_score").notNull(),
  toPar: integer("to_par").notNull(),
  earnings: integer("earnings"),
});

// ---------- Relations ----------
export const venuesRelations = relations(venues, ({ many }) => ({
  courses: many(courses),
  events: many(events),
}));

export const coursesRelations = relations(courses, ({ one, many }) => ({
  venue: one(venues, { fields: [courses.venueId], references: [venues.id] }),
  holes: many(holes),
  rounds: many(rounds),
}));

export const holesRelations = relations(holes, ({ one }) => ({
  course: one(courses, { fields: [holes.courseId], references: [courses.id] }),
}));

export const eventsRelations = relations(events, ({ one, many }) => ({
  venue: one(venues, { fields: [events.venueId], references: [venues.id] }),
  scoringType: one(scoringTypes, { fields: [events.scoringTypeId], references: [scoringTypes.id] }),
  teams: many(teams),
  rounds: many(rounds),
  results: many(eventResults),
}));

export const teamsRelations = relations(teams, ({ one, many }) => ({
  event: one(events, { fields: [teams.eventId], references: [events.id] }),
  players: many(players),
}));

export const playersRelations = relations(players, ({ one, many }) => ({
  team: one(teams, { fields: [players.teamId], references: [teams.id] }),
  user: one(user, { fields: [players.userId], references: [user.id] }),
  rounds: many(rounds),
  scores: many(scores),
  results: many(eventResults),
}));

export const roundsRelations = relations(rounds, ({ one, many }) => ({
  player: one(players, { fields: [rounds.playerId], references: [players.id] }),
  course: one(courses, { fields: [rounds.courseId], references: [courses.id] }),
  event: one(events, { fields: [rounds.eventId], references: [events.id] }),
  scores: many(scores),
}));

export const scoresRelations = relations(scores, ({ one }) => ({
  round: one(rounds, { fields: [scores.roundId], references: [rounds.id] }),
  hole: one(holes, { fields: [scores.holeId], references: [holes.id] }),
  player: one(players, { fields: [scores.playerId], references: [players.id] }),
}));

export const eventResultsRelations = relations(eventResults, ({ one }) => ({
  event: one(events, { fields: [eventResults.eventId], references: [events.id] }),
  player: one(players, { fields: [eventResults.playerId], references: [players.id] }),
}));

export const userRelations = relations(user, ({ one }) => ({
  player: one(players, { fields: [user.id], references: [players.userId] }),
}));
