import { sqliteTable, text, integer, real, uniqueIndex } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";

// ---------- Better Auth tables ----------
export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull().default(false),
  image: text("image"),
  role: text("role").notNull().default("user"), // "user" | "admin"
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
});

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: integer("access_token_expires_at", { mode: "timestamp" }),
  refreshTokenExpiresAt: integer("refresh_token_expires_at", { mode: "timestamp" }),
  scope: text("scope"),
  password: text("password"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }),
  updatedAt: integer("updated_at", { mode: "timestamp" }),
});

// ---------- Domain tables (extending user mockup) ----------
export const venues = sqliteTable("venues", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  location: text("location"),
});

export const courses = sqliteTable("courses", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  venueId: integer("venue_id").notNull().references(() => venues.id),
  name: text("name").notNull(),
  holeCount: integer("hole_count").notNull().default(18),
  par: integer("par").notNull(),
  courseRating: real("course_rating"),
  bogeyRating: real("bogey_rating"),
  slopeRating: integer("slope_rating"),
});

export const holes = sqliteTable("holes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  courseId: integer("course_id").notNull().references(() => courses.id),
  number: integer("number").notNull(),
  par: integer("par").notNull(),
  distance: integer("distance"),
});

export const scoringTypes = sqliteTable("scoring_types", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
});

export const events = sqliteTable("events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  year: integer("year").notNull(),
  venueId: integer("venue_id").notNull().references(() => venues.id),
  scheduleDate: integer("schedule_date", { mode: "timestamp" }).notNull(),
  scoringTypeId: integer("scoring_type_id").references(() => scoringTypes.id),
  isCurrent: integer("is_current", { mode: "boolean" }).notNull().default(false),
});

export const teams = sqliteTable("teams", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  eventId: integer("event_id").notNull().references(() => events.id),
  name: text("name").notNull(),
});

export const players = sqliteTable(
  "players",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: text("user_id").references(() => user.id), // optional auth link
    teamId: integer("team_id").references(() => teams.id),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    slug: text("slug").notNull().unique(),
    handicap: real("handicap").notNull().default(0),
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

export const rounds = sqliteTable("rounds", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  playerId: integer("player_id").notNull().references(() => players.id),
  courseId: integer("course_id").notNull().references(() => courses.id),
  eventId: integer("event_id").references(() => events.id), // null = practice
  roundNumber: integer("round_number"), // 1..4 for tournament rounds
  isPractice: integer("is_practice", { mode: "boolean" }).notNull().default(false),
  totalScore: integer("total_score").notNull(),
  playedAt: integer("played_at", { mode: "timestamp" }).notNull(),
  notes: text("notes"),
});

export const scores = sqliteTable("scores", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  roundId: integer("round_id").notNull().references(() => rounds.id, { onDelete: "cascade" }),
  holeId: integer("hole_id").notNull().references(() => holes.id),
  playerId: integer("player_id").notNull().references(() => players.id),
  score: integer("score").notNull(),
  putts: integer("putts"),
  fairwayHit: integer("fairway_hit", { mode: "boolean" }),
  girHit: integer("gir_hit", { mode: "boolean" }), // green-in-regulation
});

// Final standings cached per event for quick leaderboards
export const eventResults = sqliteTable("event_results", {
  id: integer("id").primaryKey({ autoIncrement: true }),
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
