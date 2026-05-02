import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { players } from "@/db/schema";
import { getSession } from "@/lib/session";
import { eq } from "drizzle-orm";

const Patch = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/).optional(),
  country: z.string().optional(),
  handicap: z.coerce.number().optional(),
  bio: z.string().nullable().optional(),
  hometown: z.string().nullable().optional(),
  turnedPro: z.coerce.number().int().nullable().optional(),
  photoUrl: z.string().url().nullable().optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  if ((session.user as { role?: string }).role !== "admin")
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = Patch.safeParse(body);
  if (!parsed.success)
    return NextResponse.json({ error: "BAD_REQUEST", issues: parsed.error.issues }, { status: 400 });
  const [updated] = await db
    .update(players)
    .set(parsed.data)
    .where(eq(players.id, Number(id)))
    .returning();
  return NextResponse.json({ player: updated });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  if ((session.user as { role?: string }).role !== "admin")
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  const { id } = await params;
  await db.delete(players).where(eq(players.id, Number(id)));
  return NextResponse.json({ ok: true });
}
