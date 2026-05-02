import { NextResponse } from "next/server";
import { db } from "@/db";
import { holes } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const idNum = Number(id);
  if (!Number.isFinite(idNum)) return NextResponse.json({ holes: [] });
  const rows = await db
    .select()
    .from(holes)
    .where(eq(holes.courseId, idNum))
    .orderBy(holes.number);
  return NextResponse.json({ holes: rows });
}
