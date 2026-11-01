import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tasks, timeEntries, dailyReports } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
  if (!task) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  const [summary] = await db
    .select({
      totalHours: sql<number>`coalesce(sum(${timeEntries.hours}), 0)::int`,
      days: sql<number>`count(distinct ${dailyReports.date})::int`,
      firstDate: sql<string | null>`min(${dailyReports.date})`,
      lastDate: sql<string | null>`max(${dailyReports.date})`,
    })
    .from(timeEntries)
    .innerJoin(dailyReports, eq(timeEntries.reportId, dailyReports.id))
    .where(eq(timeEntries.taskId, id));

  return NextResponse.json({ ...task, summary });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (body.name !== undefined) { updates.name = body.name; updates.nameOverridden = true; }
  if (body.color !== undefined) updates.color = body.color;
  if (body.archived !== undefined) updates.archived = body.archived;
  if (body.sortOrder !== undefined) updates.sortOrder = body.sortOrder;

  const [task] = await db
    .update(tasks)
    .set(updates)
    .where(eq(tasks.id, id))
    .returning();

  if (!task) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  return NextResponse.json(task);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // Delete associated time entries first
  await db.delete(timeEntries).where(eq(timeEntries.taskId, id));

  const [task] = await db
    .delete(tasks)
    .where(eq(tasks.id, id))
    .returning();

  if (!task) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
