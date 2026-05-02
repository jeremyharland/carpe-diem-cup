import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { events } from "@/db/schema";
import { getSession } from "@/lib/session";
import { eq, ne, sql } from "drizzle-orm";

const Body = z.object({
  name: z.string().min(1),
  year: z.coerce.number().int(),
  venueId: z.coerce.number().int(),
  scheduleDate: z.string(),
  isCurrent: z.boolean().default(false),
  scoringTypeId: z.coerce.number().int().optional(),
});

export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  if ((s.user as { role?: string }).role !== "admin")
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  const body = await req.json().catch(() => null);
  const parsed = Body.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: "BAD_REQUEST", issues: parsed.error.issues }, { status: 400 });

  if (parsed.data.isCurrent) {
    await db.update(events).set({ isCurrent: false }).where(sql`1=1`);
  }
  const [created] = await db
    .insert(events)
    .values({ ...parsed.data, scheduleDate: new Date(parsed.data.scheduleDate) })
    .returning();
  return NextResponse.json({ event: created }, { status: 201 });
}
