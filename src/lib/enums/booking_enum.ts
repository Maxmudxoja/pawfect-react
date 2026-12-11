// Bron enum'lari va konstantalari — backend src/libs/enums/booking_enum.ts bilan bir xil.

// BOOKED -> CHECKED_IN -> DONE; BOOKED -> CANCELLED (egasi yoki admin) / NO_SHOW (kelmadi).
export enum BookingStatus {
  BOOKED = "BOOKED",
  CHECKED_IN = "CHECKED_IN",
  DONE = "DONE",
  CANCELLED = "CANCELLED",
  NO_SHOW = "NO_SHOW",
}

// Ruxsat etilgan o'tishlar (backend bilan bir xil). User faqat BOOKED -> CANCELLED qila oladi; qolganini admin/cron qiladi.
export const BOOKING_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  [BookingStatus.BOOKED]: [BookingStatus.CHECKED_IN, BookingStatus.CANCELLED, BookingStatus.NO_SHOW],
  [BookingStatus.CHECKED_IN]: [BookingStatus.DONE],
  [BookingStatus.DONE]: [],
  [BookingStatus.CANCELLED]: [],
  [BookingStatus.NO_SHOW]: [],
};

// Aktiv (hali yakunlanmagan) statuslar: keyingi o'tishi borlari — hozir BOOKED va CHECKED_IN (backend'dagi kabi jadvaldan).
export const ACTIVE_BOOKING_STATUSES: BookingStatus[] = (Object.keys(BOOKING_TRANSITIONS) as BookingStatus[]).filter(
  (status) => BOOKING_TRANSITIONS[status].length > 0,
);

// O'tgan (yakunlangan, lekin bekor qilinmagan) statuslar: keyingi o'tishi yo'q, CANCELLED dan tashqari (hozir DONE, NO_SHOW).
export const PAST_BOOKING_STATUSES: BookingStatus[] = (Object.keys(BOOKING_TRANSITIONS) as BookingStatus[]).filter(
  (status) => BOOKING_TRANSITIONS[status].length === 0 && status !== BookingStatus.CANCELLED,
);

// GET /booking/my?scope= qiymatlari (kichik harf — URL parametri). Saralash va sahifalashni server qiladi:
//   upcoming -> ACTIVE_BOOKING_STATUSES, eng yaqini tepada; past va cancelled -> eng yangisi tepada.
export const BOOKING_SCOPES = ["upcoming", "past", "cancelled"] as const;
export type BookingScope = (typeof BOOKING_SCOPES)[number];
export const BOOKING_SCOPE_STATUSES: Record<BookingScope, BookingStatus[]> = {
  upcoming: ACTIVE_BOOKING_STATUSES,
  past: PAST_BOOKING_STATUSES,
  cancelled: [BookingStatus.CANCELLED],
};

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

// Admin bronni NO_SHOW (kelmadi) deb belgilashi mumkin: boshlanishidan shuncha daqiqa o'tgach.
export const NO_SHOW_AFTER_MINUTES = 30;

// BOOKED bron boshlanishidan shuncha daqiqa o'tsa avtomatik NO_SHOW bo'ladi (backend cron, 10 daqiqada bir).
export const AUTO_NO_SHOW_AFTER_MINUTES = 60;
