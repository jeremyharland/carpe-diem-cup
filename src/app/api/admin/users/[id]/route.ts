import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { user, players } from "@/db/schema";
import { getSession } from "@/lib/session";
import { and, eq, ne } from "drizzle-orm";

const Patch = z.object({
  role: z.enum(["user", "admin"]).optional(),
  playerId: z.number().int().positive().nullable().optional(),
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

  if (parsed.data.role) {
    await db
      .update(user)
      .set({ role: parsed.data.role, updatedAt: new Date() })
      .where(eq(user.id, id));
  }
  if (parsed.data.playerId !== undefined) {
    // detach this user from any other player first (one user per player)
    await db
      .update(players)
      .set({ userId: null })
      .where(and(eq(players.userId, id), parsed.data.playerId == null ? undefined : ne(players.id, parsed.data.playerId)));
    if (parsed.data.playerId) {
      // detach the target player from any other user
      await db
        .update(players)
        .set({ userId: null })
        .where(eq(players.id, parsed.data.playerId));
      await db
        .update(players)
        .set({ userId: id })
        .where(eq(players.id, parsed.data.playerId));
    }
  }
  return NextResponse.json({ ok: true });
}
