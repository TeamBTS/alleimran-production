"use client";
import { useEffect, useRef } from "react";

// Shows `message` for a few seconds, then calls onDone (parent clears the message)
export default function Toast({ message, onDone }) {
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => done.current(), 2600);
    return () => clearTimeout(t);
  }, [message]);

  if (!message) return null;
  return (
    <div
      role="status"
      className="fixed bottom-7 left-1/2 z-[120] max-w-[calc(100vw-32px)] -translate-x-1/2 animate-[rise_0.25s_ease] rounded-full bg-burgundy px-5 py-3 text-[0.88rem] text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)]"
    >
      {message}
    </div>
  );
}