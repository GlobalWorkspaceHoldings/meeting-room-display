import type { RoomStatus } from "./types";

/**
 * Returns mock room statuses with realistic variety so the UI can be
 * reviewed before wiring up the real Google Calendar API.
 */
export function getMockRoomStatuses(): RoomStatus[] {
  const now = new Date();

  const inMinutes = (n: number) =>
    new Date(now.getTime() + n * 60_000).toISOString();

  return [
    {
      id: "conf-a",
      name: "Conference Room A",
      capacity: 8,
      status: "occupied",
      eventTitle: "Product Roadmap Review",
      organizer: "Priya Sharma",
      endsAt: inMinutes(42),
      nextBookingAt: inMinutes(90),
    },
    {
      id: "conf-b",
      name: "Conference Room B",
      capacity: 4,
      status: "soon",
      eventTitle: "Design Sprint Kickoff",
      organizer: "Alex Chen",
      endsAt: null,
      nextBookingAt: inMinutes(18),
    },
    {
      id: "phone-1",
      name: "Phone Booth 1",
      capacity: 1,
      status: "available",
      eventTitle: null,
      organizer: null,
      endsAt: null,
      nextBookingAt: inMinutes(120),
    },
    {
      id: "phone-2",
      name: "Phone Booth 2",
      capacity: 1,
      status: "occupied",
      eventTitle: "1:1 with Marcus",
      organizer: "Jordan Lee",
      endsAt: inMinutes(12),
      nextBookingAt: null,
    },
    {
      id: "event-space",
      name: "Event Space",
      capacity: 50,
      status: "available",
      eventTitle: null,
      organizer: null,
      endsAt: null,
      nextBookingAt: null,
    },
    {
      id: "hot-desk",
      name: "Hot Desk Zone",
      capacity: null,
      status: "available",
      eventTitle: null,
      organizer: null,
      endsAt: null,
      nextBookingAt: null,
    },
  ];
}
