export type RoomStatusColor = "available" | "occupied" | "soon";

export interface RoomStatus {
  id: string;
  name: string;
  capacity: number | null; // null = open/flexible (e.g. hot desk)
  status: RoomStatusColor;
  /** Current or next event title (if public) */
  eventTitle: string | null;
  /** Organizer display name (if public) */
  organizer: string | null;
  /** ISO string — when current booking ends (if occupied) */
  endsAt: string | null;
  /** ISO string — when next booking starts (if available/soon) */
  nextBookingAt: string | null;
}
