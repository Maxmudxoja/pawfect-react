// Bron enum'lari va konstantalari — backend src/libs/enums/booking_enum.ts bilan bir xil.

// BOOKED -> CHECKED_IN -> DONE; BOOKED -> CANCELLED (egasi yoki admin) / NO_SHOW (kelmadi).
export enum BookingStatus {
  BOOKED = "BOOKED",
  CHECKED_IN = "CHECKED_IN",
  DONE = "DONE",
  CANCELLED = "CANCELLED",
  NO_SHOW = "NO_SHOW",
}

// Hamma vaqtlar 30 daqiqalik slotlarga bo'linadi.
export const SLOT_MINUTES = 30;

// Bron boshlanishi hozirdan kamida shuncha daqiqa keyin bo'lishi kerak.
export const BOOKING_LEAD_MINUTES = 60;

// Bugundan (KST) boshlab shuncha kun ichida bron qilish mumkin.
export const BOOKING_MAX_DAYS = 30;

// Egasining iltimosi (memberRequest) maksimal uzunligi.
export const MEMBER_REQUEST_MAX_LENGTH = 500;

// Boshlanishiga shuncha daqiqadan kam qolgan bronni egasi bekor qila olmaydi.
export const CANCEL_LIMIT_MINUTES = 120;
