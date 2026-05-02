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
    scores,
    user,
} from "./schema";
import { sql } from "drizzle-orm";

async function reset() {
    await db.delete(scores);
    await db.delete(eventResults);
    await db.delete(rounds);
    await db.delete(events);
    await db.delete(players);
    await db.delete(holes);
    await db.delete(courses);
    await db.delete(venues);
    await db.delete(scoringTypes);
}

function seededRand(seed: number) {
    let s = seed;
    return () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
    };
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
        .values({
            name: "Royal Outback Golf Club",
            location: "Alice Springs, NT",
        })
        .returning();
    const [moonahLinks] = await db
        .insert(venues)
        .values({ name: "Moonah Links", location: "Mornington Peninsula, VIC" })
        .returning();
    const [tallwoods] = await db
        .insert(venues)
        .values({
            name: "Tallwoods Country Club",
            location: "Tallwoods Village, NSW",
        })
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
    const [tallwoodsCourse] = await db
        .insert(courses)
        .values({
            venueId: tallwoods.id,
            name: "Tallwoods Course",
            par: 72,
            courseRating: 72.5,
            bogeyRating: 95.0,
            slopeRating: 135,
        })
        .returning();

    // Hole layouts (par sums shown)
    const layouts: Record<number, { pars: number[]; baseDistance: number }> = {
        [outbackCourse.id]: {
            pars: [4, 5, 4, 3, 4, 4, 5, 3, 4, 4, 5, 3, 4, 4, 4, 3, 5, 4],
            baseDistance: 320,
        },
        [moonahCourse.id]: {
            pars: [4, 4, 5, 3, 4, 4, 4, 3, 5, 4, 4, 5, 4, 3, 4, 5, 3, 4],
            baseDistance: 340,
        },
        [tallwoodsCourse.id]: {
            pars: [4, 4, 3, 5, 4, 4, 4, 3, 5, 4, 4, 3, 4, 5, 4, 4, 3, 4],
            baseDistance: 310,
        },
    };

    // Insert holes per course
    const courseHoles: Record<
        number,
        { id: number; number: number; par: number }[]
    > = {};
    for (const [cidStr, layout] of Object.entries(layouts)) {
        const cid = Number(cidStr);
        const inserted = await db
            .insert(holes)
            .values(
                layout.pars.map((par, i) => ({
                    courseId: cid,
                    number: i + 1,
                    par,
                    distance:
                        par === 3
                            ? layout.baseDistance / 2 - 30 + i * 4
                            : par === 5
                            ? layout.baseDistance + 180 + i * 6
                            : layout.baseDistance + i * 8,
                }))
            )
            .returning();
        courseHoles[cid] = inserted.map((h) => ({
            id: h.id,
            number: h.number,
            par: h.par,
        }));
    }

    // Players
    const playersData = [
        {
            firstName: "Banjo",
            lastName: "Patterson",
            slug: "banjo-patterson",
            country: "AUS",
            handicap: 2.1,
            hometown: "Orange, NSW",
            turnedPro: 2014,
            bio: "Long-driving station-hand turned tour pro. Three-time Cup runner-up.",
        },
        {
            firstName: "Matilda",
            lastName: "Waltzing",
            slug: "matilda-waltzing",
            country: "AUS",
            handicap: 1.5,
            hometown: "Bendigo, VIC",
            turnedPro: 2018,
            bio: "Reigning champion. Famous for never breaking a sweat.",
        },
        {
            firstName: "Bruce",
            lastName: "Kookaburra",
            slug: "bruce-kookaburra",
            country: "AUS",
            handicap: 3.0,
            hometown: "Cairns, QLD",
            turnedPro: 2010,
            bio: "Veteran shot-maker. Wins on guile, not power.",
        },
        {
            firstName: "Sheila",
            lastName: "Galah",
            slug: "sheila-galah",
            country: "AUS",
            handicap: 2.8,
            hometown: "Adelaide, SA",
            turnedPro: 2016,
            bio: "Short-game wizard from the Adelaide Hills.",
        },
        {
            firstName: "Davo",
            lastName: "Wombat",
            slug: "davo-wombat",
            country: "AUS",
            handicap: 0.5,
            hometown: "Perth, WA",
            turnedPro: 2012,
            bio: "World #4. Power hitter, occasional sand-trap diver.",
        },
        {
            firstName: "Trev",
            lastName: "Esky",
            slug: "trev-esky",
            country: "AUS",
            handicap: 4.0,
            hometown: "Darwin, NT",
            turnedPro: 2020,
            bio: "Rookie sensation. Carries his own clubs and a six-pack.",
        },
    ];
    const insertedPlayers = await db
        .insert(players)
        .values(playersData)
        .returning();

    // Events
    const [evt2024] = await db
        .insert(events)
        .values({
            name: "Carpe Diem Cup 2024",
            year: 2024,
            venueId: tallwoods.id,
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
            venueId: tallwoods.id,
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
            venueId: tallwoods.id,
            scheduleDate: new Date("2026-10-05"),
            scoringTypeId: stroke.id,
            isCurrent: true,
        })
        .returning();

    async function recordResults(
        eventId: number,
        rows: {
            slug: string;
            pos: number;
            total: number;
            toPar: number;
            earnings: number;
        }[]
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
        {
            slug: "bruce-kookaburra",
            pos: 1,
            total: 276,
            toPar: -12,
            earnings: 2700000,
        },
        {
            slug: "banjo-patterson",
            pos: 2,
            total: 278,
            toPar: -10,
            earnings: 1620000,
        },
        {
            slug: "davo-wombat",
            pos: 3,
            total: 280,
            toPar: -8,
            earnings: 1020000,
        },
        {
            slug: "matilda-waltzing",
            pos: 4,
            total: 281,
            toPar: -7,
            earnings: 720000,
        },
        {
            slug: "sheila-galah",
            pos: 5,
            total: 283,
            toPar: -5,
            earnings: 600000,
        },
        { slug: "trev-esky", pos: 6, total: 287, toPar: -1, earnings: 540000 },
    ]);

    await recordResults(evt2025.id, [
        {
            slug: "matilda-waltzing",
            pos: 1,
            total: 274,
            toPar: -14,
            earnings: 3000000,
        },
        {
            slug: "davo-wombat",
            pos: 2,
            total: 277,
            toPar: -11,
            earnings: 1800000,
        },
        {
            slug: "banjo-patterson",
            pos: 3,
            total: 279,
            toPar: -9,
            earnings: 1133000,
        },
        {
            slug: "bruce-kookaburra",
            pos: 4,
            total: 281,
            toPar: -7,
            earnings: 800000,
        },
        {
            slug: "sheila-galah",
            pos: 5,
            total: 282,
            toPar: -6,
            earnings: 666000,
        },
        { slug: "trev-esky", pos: 6, total: 284, toPar: -4, earnings: 600000 },
    ]);

    await recordResults(evt2026.id, [
        {
            slug: "matilda-waltzing",
            pos: 1,
            total: 138,
            toPar: -6,
            earnings: 0,
        },
        { slug: "trev-esky", pos: 2, total: 139, toPar: -5, earnings: 0 },
        { slug: "davo-wombat", pos: 3, total: 140, toPar: -4, earnings: 0 },
        { slug: "banjo-patterson", pos: 4, total: 141, toPar: -3, earnings: 0 },
        {
            slug: "bruce-kookaburra",
            pos: 5,
            total: 143,
            toPar: -1,
            earnings: 0,
        },
        { slug: "sheila-galah", pos: 6, total: 145, toPar: 1, earnings: 0 },
    ]);

    // Per-hole rounds for every player at each course (gives course pages real stats)
    async function insertScoredRound(
        playerId: number,
        courseId: number,
        options: {
            isPractice: boolean;
            eventId?: number;
            playedAt: Date;
            seed: number;
            bias?: number;
        }
    ) {
        const rng = seededRand(options.seed);
        const holesList = courseHoles[courseId];
        const holeScores = holesList.map((h) => {
            const r = rng();
            // Bias toward par: -1, 0, +1, +2 distribution; bias shifts mean
            const bias = options.bias ?? 0;
            let diff: number;
            if (r < 0.05 - bias * 0.05) diff = -2; // eagle/rare
            else if (r < 0.25 - bias * 0.1) diff = -1;
            else if (r < 0.65) diff = 0;
            else if (r < 0.9) diff = 1;
            else diff = 2;
            const score = Math.max(2, h.par + diff);
            const putts = score - Math.max(0, h.par - 2); // rough estimate; keep 1..3 mostly
            const putts2 = Math.min(
                4,
                Math.max(1, Math.round(putts >= 1 ? putts : 2))
            );
            return {
                holeId: h.id,
                score,
                putts: putts2,
                fairwayHit: h.par !== 3 && rng() > 0.4,
                girHit: rng() > 0.5,
            };
        });
        const total = holeScores.reduce((s, x) => s + x.score, 0);

        const [round] = await db
            .insert(rounds)
            .values({
                playerId,
                courseId,
                eventId: options.eventId,
                isPractice: options.isPractice,
                totalScore: total,
                playedAt: options.playedAt,
            })
            .returning();
        await db.insert(scores).values(
            holeScores.map((h) => ({
                roundId: round.id,
                holeId: h.holeId,
                playerId,
                score: h.score,
                putts: h.putts,
                fairwayHit: h.fairwayHit,
                girHit: h.girHit,
            }))
        );
    }

    // For each course, every player plays one practice round (gives course stats)
    let seed = 1000;
    for (const cid of [outbackCourse.id, moonahCourse.id, tallwoodsCourse.id]) {
        for (const p of insertedPlayers) {
            seed += 7;
            await insertScoredRound(p.id, cid, {
                isPractice: true,
                playedAt: new Date(2026, 3, (seed % 9) + 1),
                seed,
                bias: p.handicap < 2 ? 0.4 : p.handicap < 3 ? 0.2 : 0,
            });
        }
    }

    // A few extra practice rounds for Banjo (more visible stats on profile)
    const banjo = insertedPlayers.find((p) => p.slug === "banjo-patterson")!;
    for (let i = 0; i < 3; i++) {
        seed += 13;
        await insertScoredRound(banjo.id, outbackCourse.id, {
            isPractice: true,
            playedAt: new Date(2026, 2, 10 + i),
            seed,
            bias: 0.4,
        });
    }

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
