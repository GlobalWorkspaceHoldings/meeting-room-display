"use client";

import { useEffect, useState } from "react";
import type { RoomStatus } from "@/lib/types";

interface Props {
  room: RoomStatus;
}

function useCountdown(targetIso: string | null): string {
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (!targetIso) {
      setLabel("");
      return;
    }

    const tick = () => {
      const diff = new Date(targetIso).getTime() - Date.now();
      if (diff <= 0) {
        setLabel("now");
        return;
      }
      const totalMinutes = Math.ceil(diff / 60_000);
      if (totalMinutes < 60) {
        setLabel(`${totalMinutes}m`);
      } else {
        const h = Math.floor(totalMinutes / 60);
        const m = totalMinutes % 60;
        setLabel(m > 0 ? `${h}h ${m}m` : `${h}h`);
      }
    };

    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, [targetIso]);

  return label;
}

function formatTime(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

const STATUS_CONFIG = {
  available: {
    glow: "glow-available",
    border: "border-available/20",
    badge: "bg-available/15 text-available",
    dot: "bg-available",
    label: "Available",
    accent: "text-available",
  },
  occupied: {
    glow: "glow-occupied",
    border: "border-occupied/20",
    badge: "bg-occupied/15 text-occupied",
    dot: "bg-occupied",
    label: "In Use",
    accent: "text-occupied",
  },
  soon: {
    glow: "glow-soon",
    border: "border-soon/20",
    badge: "bg-soon/15 text-soon",
    dot: "bg-soon",
    label: "Available Soon",
    accent: "text-soon",
  },
} as const;

export default function RoomCard({ room }: Props) {
  const cfg = STATUS_CONFIG[room.status];
  const endsCountdown = useCountdown(room.endsAt);
  const nextCountdown = useCountdown(room.nextBookingAt);

  return (
    <div
      className={`
        room-card animate-fade-in
        bg-surface rounded-2xl border ${cfg.border} ${cfg.glow}
        flex flex-col justify-between p-6
        h-full overflow-hidden
      `}
    >
      {/* Top row: room name + capacity */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold text-white leading-tight tracking-tight">
            {room.name}
          </h2>
          {room.capacity !== null ? (
            <p className="text-sm text-white/35 mt-0.5 font-medium">
              Seats {room.capacity}
            </p>
          ) : (
            <p className="text-sm text-white/35 mt-0.5 font-medium">
              Open seating
            </p>
          )}
        </div>

        {/* Status badge */}
        <span
          className={`shrink-0 inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-full ${cfg.badge}`}
        >
          <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
          {cfg.label}
        </span>
      </div>

      {/* Middle: event info */}
      <div className="flex-1 flex flex-col justify-center py-3">
        {room.status === "occupied" && room.eventTitle && (
          <div className="space-y-1">
            <p className="text-xl font-semibold text-white/90 leading-snug line-clamp-2">
              {room.eventTitle}
            </p>
            {room.organizer && (
              <p className="text-sm text-white/40 font-medium">
                {room.organizer}
              </p>
            )}
          </div>
        )}

        {room.status === "soon" && room.eventTitle && (
          <div className="space-y-1">
            <p className="text-base font-medium text-white/50 leading-snug line-clamp-2">
              Up next: {room.eventTitle}
            </p>
            {room.organizer && (
              <p className="text-sm text-white/30 font-medium">
                {room.organizer}
              </p>
            )}
          </div>
        )}

        {room.status === "available" && !room.nextBookingAt && (
          <p className="text-base text-white/30 font-medium">
            No bookings scheduled
          </p>
        )}
      </div>

      {/* Bottom: time info */}
      <div className="mt-auto">
        {room.status === "occupied" && room.endsAt && (
          <div className="flex items-baseline gap-2">
            <span className={`text-4xl font-extrabold ${cfg.accent} tabular-nums`}>
              {endsCountdown}
            </span>
            <span className="text-sm text-white/35 font-medium">
              remaining &middot; free at {formatTime(room.endsAt)}
            </span>
          </div>
        )}

        {room.status === "soon" && room.nextBookingAt && (
          <div className="flex items-baseline gap-2">
            <span className={`text-4xl font-extrabold ${cfg.accent} tabular-nums`}>
              {nextCountdown}
            </span>
            <span className="text-sm text-white/35 font-medium">
              until booked &middot; starts {formatTime(room.nextBookingAt)}
            </span>
          </div>
        )}

        {room.status === "available" && room.nextBookingAt && (
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-white/50 tabular-nums">
              {nextCountdown}
            </span>
            <span className="text-sm text-white/30 font-medium">
              free &middot; next booking {formatTime(room.nextBookingAt)}
            </span>
          </div>
        )}

        {room.status === "available" && !room.nextBookingAt && (
          <div className="h-10" /> /* spacer to keep card height consistent */
        )}
      </div>
    </div>
  );
}
