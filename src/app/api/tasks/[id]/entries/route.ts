import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { timeEntries, dailyReports } from "@/db/schema";
import { eq, lt, and, desc } from "drizzle-orm";

// Time entries for a single task, newest first. Paginate with ?before=YYYY-MM-DD
// (the oldest date already loaded); each report has a unique date, so the date
// works as a cursor.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const before = request.nextUrl.searchParams.get("before");
  const limit = Math.min(
    Math.max(parseInt(request.nextUrl.searchParams.get("limit") || "20", 10) || 20, 1),
    100
  );

  const conditions = [eq(timeEntries.taskId, id)];
  if (before) conditions.push(lt(dailyReports.date, before));

  const entries = await db
    .select({
      id: timeEntries.id,
      date: dailyReports.date,
      hours: timeEntries.hours,
      memo: timeEntries.memo,
    })
    .from(timeEntries)
    .innerJoin(dailyReports, eq(timeEntries.reportId, dailyReports.id))
    .where(and(...conditions))
    .orderBy(desc(dailyReports.date))
    .limit(limit);

  return NextResponse.json(entries);
}
