"use client";

import { useEffect, useState, useCallback } from "react";
import RoomCard from "@/components/RoomCard";
import Clock from "@/components/Clock";
import BookingQR from "@/components/BookingQR";
import type { RoomStatus } from "@/lib/types";

const REFRESH_INTERVAL_MS = 60_000;

export default function DisplayPage() {
  const [rooms, setRooms] = useState<RoomStatus[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchRooms = useCallback(async () => {
    try {
      const res = await fetch("/api/rooms", { cache: "no-store" });
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const data: RoomStatus[] = await res.json();
      setRooms(data);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load rooms");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRooms();
    const interval = setInterval(fetchRooms, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchRooms]);

  const bookingUrl = process.env.NEXT_PUBLIC_BOOKING_URL ?? "";

  return (
    <main className="h-screen w-screen bg-background flex flex-col overflow-hidden select-none">
      {/* Header */}
      <header className="flex items-center justify-between px-8 py-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          {/* Live indicator */}
          <span className="flex items-center gap-2 text-xs font-medium text-white/40 uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-available live-dot" />
            Live
          </span>
          {lastUpdated && (
            <span className="text-xs text-white/20">
              Updated {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
        </div>

        <h1 className="text-lg font-semibold tracking-tight text-white/70">
          Space Availability
        </h1>

        <Clock />
      </header>

      {/* Room grid */}
      <div className="flex-1 min-h-0 p-6">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-white/30 text-xl font-medium animate-pulse">
              Loading room data…
            </div>
          </div>
        ) : error ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-occupied/70 text-lg font-medium">{error}</div>
          </div>
        ) : (
          <div className="h-full grid grid-cols-3 grid-rows-2 gap-5">
            {rooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="flex items-center justify-between px-8 py-4 border-t border-white/5">
        <p className="text-xs text-white/20 uppercase tracking-widest font-medium">
          Book a room
        </p>
        {bookingUrl ? (
          <BookingQR url={bookingUrl} />
        ) : (
          <div className="w-16 h-16 bg-surface rounded-lg flex items-center justify-center text-white/10 text-xs">
            QR
          </div>
        )}
      </footer>
    </main>
  );
}
