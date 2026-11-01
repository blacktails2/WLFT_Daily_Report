"use client";

import { useEffect, useRef, useState } from "react";

interface ToastProps {
  message: string | null;
  duration?: number;
  onDone: () => void;
}

export function Toast({ message, duration = 2000, onDone }: ToastProps) {
  const [exiting, setExiting] = useState(false);
  const [prevMessage, setPrevMessage] = useState(message);

  // A new message restarts the enter animation (adjusting state during render
  // instead of in an effect avoids an extra render with the old state)
  if (message !== prevMessage) {
    setPrevMessage(message);
    setExiting(false);
  }

  // Keep the latest onDone without restarting the timers whenever the parent
  // re-renders with a new inline callback
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (!message) return;

    const exitTimer = setTimeout(() => {
      setExiting(true);
    }, duration - 300);

    const removeTimer = setTimeout(() => {
      onDoneRef.current();
    }, duration);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(removeTimer);
    };
  }, [message, duration]);

  if (!message) return null;

  return (
    <div
      className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-[var(--color-bg)] text-[var(--color-accent)] border border-[var(--color-accent)] text-sm z-50"
      style={{
        animation: exiting
          ? "toastOut 0.3s ease-in forwards"
          : "toastIn 0.2s ease-out",
      }}
    >
      {message}
    </div>
  );
}
