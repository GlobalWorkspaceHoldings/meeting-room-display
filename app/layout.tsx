import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Room Status Display",
  description: "Live room availability for the coworking space",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
