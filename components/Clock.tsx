"use client";

import { useEffect, useState } from "react";

export default function Clock() {
  const [time, setTime] = useState<Date | null>(null);

  useEffect(() => {
    setTime(new Date());
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!time) return <div className="w-32" />; // prevent layout shift

  const timeStr = time.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  const dateStr = time.toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="text-right">
      <div className="text-2xl font-bold tabular-nums text-white/90 leading-none tracking-tight">
        {timeStr}
      </div>
      <div className="text-xs text-white/30 mt-0.5 font-medium tracking-wide uppercase">
        {dateStr}
      </div>
    </div>
  );
}
