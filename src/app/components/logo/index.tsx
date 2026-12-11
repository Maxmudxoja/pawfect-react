// PAWFECT LOGO: panja belgisi (inline SVG) + "Paw" "fect" so'z belgisi.
// Admin paneldagi ../pawfect-backend/src/views/includes/logo.ejs bilan bir xil. Uslublari css/index.css (3-bo'lim).
//   size     — belgining balandligi, px (default 36); so'z belgisi shunga mos o'lchamda.
//   wordmark — "Pawfect" yozuvi ko'rinsinmi (default true). false bo'lsa yozuv faqat ekran o'quvchilar uchun qoladi.
// Sichqoncha ustiga borganda barmoqlar navbat bilan sakraydi (faqat prefers-reduced-motion: no-preference).
import React, { CSSProperties } from "react";

interface LogoProps {
  size?: number;
  wordmark?: boolean;
}

export default function Logo({ size = 36, wordmark = true }: LogoProps) {
  const style = { "--logo-size": `${size}px` } as CSSProperties;

  return (
    <span className="pf-logo" style={style}>
      <svg
        className="pf-logo-mark"
        viewBox="0 0 120 110"
        width={Math.round((size * 120) / 110)}
        height={size}
        aria-hidden="true"
        focusable="false"
      >
        <g className="toe">
          <ellipse cx="33" cy="42" rx="9" ry="12" fill="#E07A5F" transform="rotate(-22 33 42)" />
        </g>
        <g className="toe">
          <ellipse cx="51" cy="27" rx="9" ry="12" fill="#E07A5F" transform="rotate(-6 51 27)" />
        </g>
        <g className="toe">
          <ellipse cx="71" cy="27" rx="9" ry="12" fill="#E07A5F" transform="rotate(6 71 27)" />
        </g>
        <g className="toe">
          <ellipse cx="89" cy="42" rx="9" ry="12" fill="#E07A5F" transform="rotate(22 89 42)" />
        </g>
        <path
          className="pad"
          d="M61 99 C 28 78, 32 51, 49 53 C 55 54, 59 58, 61 63 C 63 58, 67 54, 73 53 C 90 51, 94 78, 61 99 Z"
          fill="#C8553D"
        />
      </svg>
      <span className={wordmark ? "pf-logo-word" : "pf-logo-word pf-sr-only"}>
        <span className="paw">Paw</span>
        <span className="fect">fect</span>
      </span>
    </span>
  );
}
