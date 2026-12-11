// PANJA IZLARI: admin login sahifasidagidek (../pawfect-backend/src/views/includes/auth-brand.ejs) hero bo'ylab yurib o'tadi.
// Izlar hero'ning YUQORI CHETI bo'ylab (matn boshlanishidan tepada) chapdan o'ngga joylashgan — matn ustidan o'tmaydi.
// Animatsiya sof CSS (css/home.css, .pf-paw-print): har iz navbat bilan paydo bo'lib so'nadi; hammasi bir xil sikl uzunligida
// takrorlanadi. prefers-reduced-motion: reduce bo'lsa izlar xira, harakatsiz turadi. Kichik ekranda yashiriladi.
import React, { CSSProperties } from "react";

// [left %, top px, burilish gradusda] — navbat bilan chap / o'ng oyoq (biroz siljigan).
const TRAIL: [number, number, number][] = [
  [4, 30, 90], [11, 44, 90], [18, 30, 90], [25, 44, 90], [32, 30, 90], [39, 44, 90],
  [46, 30, 90], [53, 44, 90], [60, 30, 90], [67, 44, 90], [74, 30, 90], [81, 44, 90],
  [88, 30, 90], [95, 44, 90],
];

export default function PawTrail() {
  return (
    <div className="pf-paw-trail" aria-hidden="true">
      {TRAIL.map(([left, top, rot], i) => (
        <svg
          key={i}
          className="pf-paw-print"
          viewBox="0 0 120 110"
          focusable="false"
          style={
            {
              left: `${left}%`,
              top: `${top}px`,
              "--rot": `${rot}deg`,
              "--i": i,
              "--n": TRAIL.length,
            } as CSSProperties
          }
        >
          <ellipse cx="33" cy="42" rx="9" ry="12" transform="rotate(-22 33 42)" />
          <ellipse cx="51" cy="27" rx="9" ry="12" transform="rotate(-6 51 27)" />
          <ellipse cx="71" cy="27" rx="9" ry="12" transform="rotate(6 71 27)" />
          <ellipse cx="89" cy="42" rx="9" ry="12" transform="rotate(22 89 42)" />
          <path d="M61 99 C 28 78, 32 51, 49 53 C 55 54, 59 58, 61 63 C 63 58, 67 54, 73 53 C 90 51, 94 78, 61 99 Z" />
        </svg>
      ))}
    </div>
  );
}
