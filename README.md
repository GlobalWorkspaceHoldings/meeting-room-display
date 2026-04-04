# Meeting Room Display

A full-screen lobby display showing live room availability, powered by Google Calendar and Next.js 14.

## Sample Data

Out of the box the app runs on **mock data** — no credentials or calendar setup needed. The mock data includes a realistic mix of statuses (occupied, available soon, available) so you can preview the full UI immediately.

To run it:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You'll see the display with sample rooms and fake bookings.

When you're ready to show real calendar data, follow the **Google Calendar Setup** section below.

---

## Google Calendar Setup

### 1. Create a Service Account

1. Go to [Google Cloud Console](https://console.cloud.google.com) → IAM & Admin → Service Accounts
2. Create a new service account (e.g. `room-display`)
3. Generate a JSON key and download it

### 2. Enable the Calendar API

In your project, enable **Google Calendar API** under APIs & Services.

### 3. Share each room calendar with the service account

For each room calendar:
- Open Google Calendar → Settings → click the calendar → "Share with specific people"
- Add your service account email (e.g. `room-display@project.iam.gserviceaccount.com`)
- Give it **"See all event details"** permission

### 4. Get each Calendar ID

Settings → the calendar → "Integrate calendar" section → copy the **Calendar ID**.

Resource calendars look like: `c_abc123@resource.calendar.google.com`

### 5. Add credentials

Copy the example env file and fill it in:

```bash
cp .env.local.example .env.local
```

```env
GOOGLE_SERVICE_ACCOUNT_EMAIL=room-display@your-project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----\n"

CALENDAR_ID_CONF_A=...
CALENDAR_ID_CONF_B=...
CALENDAR_ID_PHONE_1=...
CALENDAR_ID_PHONE_2=...
CALENDAR_ID_EVENT_SPACE=...

NEXT_PUBLIC_BOOKING_URL=https://your-booking-platform.com/book
```

> **Note:** When pasting the private key, keep the `\n` newline escapes — do **not** expand them into real newlines in `.env.local`.

Once `.env.local` is populated, restart `npm run dev` and the app will switch from mock data to live calendar data automatically.

---

## Deploy to Netlify

```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod
```

In the Netlify dashboard → Site settings → Environment variables, add all variables from `.env.local.example`.

---

## How It Works

| Status | Color | Condition |
|--------|-------|-----------|
| Available | Green | No current booking, next booking >30 min away |
| Available Soon | Yellow | No current booking, next booking ≤30 min away |
| In Use | Red | Active booking right now |

The display auto-refreshes every **60 seconds** via a client-side interval calling `/api/rooms`. No page reload occurs.

---

## Customising Rooms

Edit `lib/calendar.ts` → `getRoomConfigs()` to add, remove, or rename rooms. Each room needs its own Google Calendar ID.

The **Hot Desk Zone** is hardcoded as always-available (no calendar). Remove it from `getRoomStatuses()` if you want to track it.
