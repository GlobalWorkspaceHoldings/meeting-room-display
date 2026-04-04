"use client";

import { QRCodeSVG } from "qrcode.react";

interface Props {
  url: string;
}

export default function BookingQR({ url }: Props) {
  return (
    <div className="flex items-center gap-3">
      <p className="text-xs text-white/25 font-medium text-right leading-tight">
        Scan to
        <br />
        book a room
      </p>
      <div className="bg-white p-1.5 rounded-lg">
        <QRCodeSVG value={url} size={56} bgColor="#ffffff" fgColor="#0f0f0f" />
      </div>
    </div>
  );
}
