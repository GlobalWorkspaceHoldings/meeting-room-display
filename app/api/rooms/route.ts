import { NextResponse } from "next/server";
import { getRoomStatuses } from "@/lib/calendar";
import { getMockRoomStatuses } from "@/lib/mockData";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  // If Google Calendar credentials are not configured, return mock data
  const hasCredentials =
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
    process.env.GOOGLE_PRIVATE_KEY;

  if (!hasCredentials) {
    return NextResponse.json(getMockRoomStatuses());
  }

  try {
    const rooms = await getRoomStatuses();
    return NextResponse.json(rooms);
  } catch (err) {
    console.error("Calendar API error:", err);
    return NextResponse.json(
      { error: "Failed to fetch calendar data" },
      { status: 500 }
    );
  }
}
