import { google } from "googleapis";
import type { RoomStatus, RoomStatusColor } from "./types";

const SOON_THRESHOLD_MINUTES = 30;

interface RoomConfig {
  id: string;
  name: string;
  capacity: number | null;
  calendarId: string;
}

function getRoomConfigs(): RoomConfig[] {
  return [
    {
      id: "conf-a",
      name: "Conference Room A",
      capacity: 8,
      calendarId: process.env.CALENDAR_ID_CONF_A!,
    },
    {
      id: "conf-b",
      name: "Conference Room B",
      capacity: 4,
      calendarId: process.env.CALENDAR_ID_CONF_B!,
    },
    {
      id: "phone-1",
      name: "Phone Booth 1",
      capacity: 1,
      calendarId: process.env.CALENDAR_ID_PHONE_1!,
    },
    {
      id: "phone-2",
      name: "Phone Booth 2",
      capacity: 1,
      calendarId: process.env.CALENDAR_ID_PHONE_2!,
    },
    {
      id: "event-space",
      name: "Event Space",
      capacity: 50,
      calendarId: process.env.CALENDAR_ID_EVENT_SPACE!,
    },
  ];
}

function getAuthClient() {
  const privateKey = (process.env.GOOGLE_PRIVATE_KEY ?? "").replace(
    /\\n/g,
    "\n"
  );

  return new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: privateKey,
    },
    scopes: ["https://www.googleapis.com/auth/calendar.readonly"],
  });
}

export async function getRoomStatuses(): Promise<RoomStatus[]> {
  const auth = getAuthClient();
  const calendar = google.calendar({ version: "v3", auth });

  const now = new Date();
  const windowEnd = new Date(now.getTime() + 24 * 60 * 60 * 1000); // look ahead 24h

  const rooms = getRoomConfigs();

  const results = await Promise.all(
    rooms.map(async (room): Promise<RoomStatus> => {
      try {
        const res = await calendar.events.list({
          calendarId: room.calendarId,
          timeMin: now.toISOString(),
          timeMax: windowEnd.toISOString(),
          singleEvents: true,
          orderBy: "startTime",
          maxResults: 5,
        });

        const events = res.data.items ?? [];

        // Find an event happening right now
        const currentEvent = events.find((e) => {
          const start = new Date(e.start?.dateTime ?? e.start?.date ?? "");
          const end = new Date(e.end?.dateTime ?? e.end?.date ?? "");
          return start <= now && end > now;
        });

        // Find the next upcoming event (not currently running)
        const nextEvent = events.find((e) => {
          const start = new Date(e.start?.dateTime ?? e.start?.date ?? "");
          return start > now;
        });

        if (currentEvent) {
          const endsAt = currentEvent.end?.dateTime ?? null;
          return {
            id: room.id,
            name: room.name,
            capacity: room.capacity,
            status: "occupied",
            eventTitle: currentEvent.summary ?? "Busy",
            organizer: currentEvent.organizer?.displayName ?? null,
            endsAt,
            nextBookingAt:
              nextEvent?.start?.dateTime ?? nextEvent?.start?.date ?? null,
          };
        }

        if (nextEvent) {
          const nextStart = new Date(
            nextEvent.start?.dateTime ?? nextEvent.start?.date ?? ""
          );
          const minutesUntil =
            (nextStart.getTime() - now.getTime()) / 60_000;
          const status: RoomStatusColor =
            minutesUntil <= SOON_THRESHOLD_MINUTES ? "soon" : "available";

          return {
            id: room.id,
            name: room.name,
            capacity: room.capacity,
            status,
            eventTitle: status === "soon" ? (nextEvent.summary ?? "Meeting") : null,
            organizer:
              status === "soon"
                ? (nextEvent.organizer?.displayName ?? null)
                : null,
            endsAt: null,
            nextBookingAt:
              nextEvent.start?.dateTime ?? nextEvent.start?.date ?? null,
          };
        }

        // Nothing booked
        return {
          id: room.id,
          name: room.name,
          capacity: room.capacity,
          status: "available",
          eventTitle: null,
          organizer: null,
          endsAt: null,
          nextBookingAt: null,
        };
      } catch (err) {
        console.error(`Error fetching calendar for ${room.name}:`, err);
        // Return safe fallback rather than crashing the whole page
        return {
          id: room.id,
          name: room.name,
          capacity: room.capacity,
          status: "available",
          eventTitle: null,
          organizer: null,
          endsAt: null,
          nextBookingAt: null,
        };
      }
    })
  );

  // Hot Desk Zone has no calendar — always available
  results.push({
    id: "hot-desk",
    name: "Hot Desk Zone",
    capacity: null,
    status: "available",
    eventTitle: null,
    organizer: null,
    endsAt: null,
    nextBookingAt: null,
  });

  return results;
}
