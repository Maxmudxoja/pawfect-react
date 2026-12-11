// PAW PLACEHOLDER: rasm yo'q bo'lganda (mahsulot, pet, avatar) ko'rsatiladigan tint fon + panja belgisi.
// Bezak sifatida: ekran o'quvchiga alt matnni chaqiruvchi tomon beradi (label).
import React from "react";

interface PawPlaceholderProps {
  label?: string; // ekran o'quvchi uchun matn; berilmasa — faqat bezak
  className?: string;
  rounded?: number | string;
}

export default function PawPlaceholder({ label, className, rounded = 12 }: PawPlaceholderProps) {
  return (
    <span
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        background: "var(--primary-tint)",
        borderRadius: rounded,
      }}
    >
      <svg viewBox="0 0 120 110" width="42%" style={{ maxWidth: 96, opacity: 0.55 }} aria-hidden="true" focusable="false">
        <ellipse cx="33" cy="42" rx="9" ry="12" fill="#E07A5F" transform="rotate(-22 33 42)" />
        <ellipse cx="51" cy="27" rx="9" ry="12" fill="#E07A5F" transform="rotate(-6 51 27)" />
        <ellipse cx="71" cy="27" rx="9" ry="12" fill="#E07A5F" transform="rotate(6 71 27)" />
        <ellipse cx="89" cy="42" rx="9" ry="12" fill="#E07A5F" transform="rotate(22 89 42)" />
        <path d="M61 99 C 28 78, 32 51, 49 53 C 55 54, 59 58, 61 63 C 63 58, 67 54, 73 53 C 90 51, 94 78, 61 99 Z" fill="#C8553D" />
      </svg>
    </span>
  );
}
