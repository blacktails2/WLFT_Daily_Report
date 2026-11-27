"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { MoreHorizontal } from "lucide-react";

export interface ActionItem {
  label: string;
  icon?: ReactNode;
  hint?: string;
  disabled?: boolean;
  danger?: boolean;
  onSelect: () => void;
}

interface ActionsMenuProps {
  // Built when the menu opens, so items can reflect state outside React
  // (e.g. what is currently in localStorage)
  getItems: () => ActionItem[];
}

export function ActionsMenu({ getItems }: ActionsMenuProps) {
  const [items, setItems] = useState<ActionItem[] | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const open = items !== null;

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setItems(null);
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setItems(null);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setItems(open ? null : getItems())}
        aria-haspopup="menu"
        aria-expanded={open}
        title="More actions"
        className={`w-9 h-9 flex items-center justify-center rounded-full hover:bg-[var(--color-accent)] hover:text-white transition-all ease-in duration-100 ${
          open ? "bg-[var(--color-accent)] text-white" : ""
        }`}
      >
        <MoreHorizontal size={18} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute left-0 top-full mt-2 min-w-56 py-1 bg-[var(--color-bg)] border border-[var(--color-main)] text-sm z-50"
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                setItems(null);
                item.onSelect();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 text-left transition-all ease-in duration-100 disabled:opacity-40 disabled:pointer-events-none hover:bg-[var(--color-accent)] hover:text-white ${
                item.danger ? "text-[var(--color-accent)]" : ""
              }`}
            >
              {item.icon}
              <span className="flex-1">{item.label}</span>
              {item.hint && <span className="text-xs opacity-60">{item.hint}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
