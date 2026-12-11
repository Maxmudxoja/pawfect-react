// Bildirishnoma enum'lari va konstantalari — backend src/libs/enums/notification_enum.ts bilan bir xil.

// VACCINE_DUE — emlash muddati yaqin, BOOKING_REMINDER — ertangi bron, BOOKING_NO_SHOW — bron NO_SHOW bo'ldi.
export enum NotificationType {
  VACCINE_DUE = "VACCINE_DUE",
  BOOKING_REMINDER = "BOOKING_REMINDER",
  BOOKING_NO_SHOW = "BOOKING_NO_SHOW",
}

// GET /notification/my: standart va maksimal limit.
export const NOTIFICATION_DEFAULT_LIMIT = 10;
export const NOTIFICATION_MAX_LIMIT = 50;

// Kunlik eslatmalar (emlash, ertangi bron) har kuni shu soatda (KST) yuboriladi.
export const DAILY_REMINDER_HOUR = 9;

// Emlash eslatmasi: nextDueAt bugundan boshlab shuncha kun ichida bo'lsa.
export const VACCINE_DUE_DAYS = 7;
