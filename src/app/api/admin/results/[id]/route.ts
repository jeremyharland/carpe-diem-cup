import { NextResponse } from "next/server";
import { db } from "@/db";
import { eventResults } from "@/db/schema";
import { getSession } from "@/lib/session";
import { eq } from "drizzle-orm";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  if ((s.user as { role?: string }).role !== "admin")
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  const { id } = await params;
  await db.delete(eventResults).where(eq(eventResults.id, Number(id)));
  return NextResponse.json({ ok: true });
}
