import { cn } from "@/lib/utils";

/**
 * Task color dot. Inside a `group` element (e.g. a link to the task), hovering
 * the group turns the dot the accent color. The accent layer sits on top of
 * the task color (which is an inline style, so a hover class can't override it).
 */
export function TaskDot({ color, className }: { color: string; className?: string }) {
  return (
    <span
      className={cn("relative inline-block rounded-full shrink-0", className)}
      style={{ backgroundColor: color }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full bg-[var(--color-accent)] opacity-0 group-hover:opacity-100 transition-opacity ease-in duration-100"
      />
    </span>
  );
}
