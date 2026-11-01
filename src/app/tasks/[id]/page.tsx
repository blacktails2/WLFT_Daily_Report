"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { useRouter, useParams } from "next/navigation";
import { displayDate } from "@/lib/utils";
import { PageTitle } from "@/components/page-title";

interface TaskSummary {
  totalHours: number;
  days: number;
  firstDate: string | null;
  lastDate: string | null;
}

interface TaskDetail {
  id: string;
  name: string;
  color: string;
  archived: boolean;
  summary: TaskSummary;
}

interface TaskEntry {
  id: string;
  date: string;
  hours: number;
  memo: string | null;
}

const PAGE_SIZE = 20;

export default function TaskDetailPage() {
  const params = useParams();
  const taskId = params.id as string;
  // keyed so all state starts fresh when navigating between tasks
  return <TaskDetail key={taskId} taskId={taskId} />;
}

function TaskDetail({ taskId }: { taskId: string }) {
  const router = useRouter();

  const [task, setTask] = useState<TaskDetail | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [entries, setEntries] = useState<TaskEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const loadingMoreRef = useRef(false);
  const entriesRef = useRef<TaskEntry[]>([]);
  useEffect(() => {
    entriesRef.current = entries;
  }, [entries]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch(`/api/tasks/${taskId}`),
      fetch(`/api/tasks/${taskId}/entries?limit=${PAGE_SIZE}`),
    ]).then(async ([taskRes, entriesRes]) => {
      if (cancelled) return;
      if (!taskRes.ok) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const taskData: TaskDetail = await taskRes.json();
      const entriesData: TaskEntry[] = entriesRes.ok ? await entriesRes.json() : [];
      if (cancelled) return;
      setTask(taskData);
      setEntries(entriesData);
      setHasMore(entriesData.length >= PAGE_SIZE);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [taskId]);

  const loadMore = useCallback(async () => {
    if (loadingMoreRef.current || !hasMore) return;
    const oldestDate = entriesRef.current[entriesRef.current.length - 1]?.date;
    if (!oldestDate) return;
    loadingMoreRef.current = true;

    try {
      const res = await fetch(
        `/api/tasks/${taskId}/entries?before=${oldestDate}&limit=${PAGE_SIZE}`
      );
      const data: TaskEntry[] = await res.json();
      if (data.length < PAGE_SIZE) setHasMore(false);
      if (data.length > 0) {
        setEntries((prev) => {
          const existing = new Set(prev.map((e) => e.id));
          return [...prev, ...data.filter((e) => !existing.has(e.id))];
        });
      }
    } finally {
      loadingMoreRef.current = false;
    }
  }, [taskId, hasMore]);

  useEffect(() => {
    if (loading) return;
    const el = bottomRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (obs) => { if (obs[0].isIntersecting && !loadingMoreRef.current) loadMore(); },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
    // entries is a dep so the observer re-attaches after each load and keeps
    // loading while the sentinel stays in view
  }, [loading, entries, loadMore]);

  function close() {
    if (window.history.length > 1) router.back();
    else router.push("/tasks");
  }

  const summary = task?.summary;

  return (
    <div className="max-w-3xl px-4 pt-6 pb-24 md:px-6 md:pt-18 md:pb-6 relative z-10">
      <PageTitle title="Task" />
      <div className="sticky top-0 bg-[var(--color-bg)] z-20 flex items-center justify-end py-4 -mx-6 px-6 mb-6">
        <button
          onClick={close}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-[var(--color-accent)] hover:text-white transition-all ease-in duration-100"
        >
          <X size={18} />
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-[var(--color-main-hover)]">Loading...</div>
      ) : notFound || !task ? (
        <div className="text-center py-12 text-[var(--color-main-hover)]">Task not found.</div>
      ) : (
        <>
          {/* Header */}
          <div className="border-b border-[var(--color-main)] pb-10">
            <div className="flex items-center gap-3 mb-2">
              <div
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: task.color }}
              />
              <h2 className="font-normal" style={{ fontSize: "24px", lineHeight: 1.1 }}>
                {task.name}
              </h2>
              {task.archived && (
                <span className="text-xs text-[var(--color-main-hover)] border border-[var(--color-main-hover)] rounded-full px-2 py-0.5">
                  Archived
                </span>
              )}
            </div>
            {summary && summary.days > 0 ? (
              <>
                <div className="font-semibold" style={{ fontSize: "24px", lineHeight: 1.1 }}>
                  {summary.totalHours}h
                </div>
                <p className="text-sm mt-2 text-[var(--color-main-hover)]">
                  {summary.days} days · {displayDate(summary.firstDate!)} – {displayDate(summary.lastDate!)}
                </p>
              </>
            ) : (
              <p className="text-sm text-[var(--color-main-hover)]">No reports for this task yet.</p>
            )}
          </div>

          {/* Entries */}
          <div>
            {entries.map((entry) => (
              // Whole entry is the link, so the hover background fills the
              // area between the separator lines
              <Link
                key={entry.id}
                href={`/calendar/${entry.date}`}
                className="block pt-6 pb-8 border-b border-[var(--color-main)] last:border-b-0 hover:bg-gray-100 transition-all ease-in duration-100"
              >
                <div className="flex items-baseline gap-3">
                  <span className="text-base font-medium">{displayDate(entry.date)}</span>
                  <span className="text-base font-semibold">{entry.hours}h</span>
                </div>
                {entry.memo ? (
                  <p className="text-sm mt-2 whitespace-pre-wrap text-[var(--color-main-hover)]">
                    {entry.memo}
                  </p>
                ) : (
                  <p className="text-sm mt-2 text-[var(--color-main-hover)] opacity-50">—</p>
                )}
              </Link>
            ))}
          </div>

          <div ref={bottomRef} className="h-4">
            {!hasMore && entries.length > 0 && (
              <p className="text-center text-xs text-[var(--color-main-hover)] opacity-50">No older reports</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
