import { NextResponse } from "next/server";
import { db } from "@/db";
import { courses, venues } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const rows = await db
    .select({
      id: courses.id,
      name: courses.name,
      par: courses.par,
      venueName: venues.name,
    })
    .from(courses)
    .leftJoin(venues, eq(courses.venueId, venues.id))
    .orderBy(courses.name);
  return NextResponse.json({ courses: rows });
}
