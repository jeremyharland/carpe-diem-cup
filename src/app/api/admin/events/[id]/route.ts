import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { events } from "@/db/schema";
import { getSession } from "@/lib/session";
import { eq, ne, sql } from "drizzle-orm";

const Patch = z.object({
  name: z.string().optional(),
  year: z.coerce.number().int().optional(),
  venueId: z.coerce.number().int().optional(),
  scheduleDate: z.string().optional(),
  isCurrent: z.boolean().optional(),
  scoringTypeId: z.coerce.number().int().optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  if ((s.user as { role?: string }).role !== "admin")
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  const { id } = await params;
  const idNum = Number(id);
  const body = await req.json().catch(() => null);
  const parsed = Patch.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: "BAD_REQUEST", issues: parsed.error.issues }, { status: 400 });

  if (parsed.data.isCurrent === true) {
    await db.update(events).set({ isCurrent: false }).where(ne(events.id, idNum));
  }

  const update: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.scheduleDate) update.scheduleDate = new Date(parsed.data.scheduleDate);
  const [updated] = await db.update(events).set(update).where(eq(events.id, idNum)).returning();
  return NextResponse.json({ event: updated });
}
