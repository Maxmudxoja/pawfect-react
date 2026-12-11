// BRON YORDAMCHILARI (sof funksiyalar, React'siz): sanalar (KST), ish kunlari, vaqtlarni guruhlash, o'lcham bo'yicha
// narx/davomiylik, bron qadamlari (URL), "Mening bronlarim" tab'lari va bekor qilish qoidasi.
// Qoidalar backend Booking.service / booking_enum bilan mos — UI faqat ko'rsatadi, haqiqiy tekshiruv serverda.
import {
  ACTIVE_BOOKING_STATUSES,
  BOOKING_MAX_DAYS,
  BOOKING_TRANSITIONS,
  BookingStatus,
  CANCEL_LIMIT_MINUTES,
} from "./enums/booking_enum";
import { GroomerStatus } from "./enums/service_enum";
import { PetSize } from "./enums/pet_enum";
import { AvailableSlot, Booking } from "./types/booking";
import { Groomer, Service, SizeOption } from "./types/service";
import { KST_TIME_ZONE } from "./format";
import { daysBetweenKeys, kstDateKey } from "./pets";

/** SANALAR (KST) */

// Bron sahifasida ko'rsatiladigan kunlar soni (backend oynasi BOOKING_MAX_DAYS = 30 dan oshmaydi).
export const BOOKING_DAYS_SHOWN = Math.min(14, BOOKING_MAX_DAYS);

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "YYYY-MM-DD" + n kun.
export const addDaysToKey = (key: string, days: number): string => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
};

// Kalendar kunining hafta kuni (0 = yakshanba) — backend weekdayOf bilan bir xil.
export const weekdayOfKey = (key: string): number => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
};

export interface BookingDay {
  date: string; //     "YYYY-MM-DD" (KST)
  weekday: string; //  "Tue"
  day: number; //      12
  month: string; //    "Dec"
  label: string; //    "Today", "Tomorrow" yoki "Tue"
  fullLabel: string; // "Tuesday, Dec 12" ko'rinishidagi ekran o'quvchi matni
  disabled: boolean; // shu kuni birorta ACTIVE groomer ishlamaydi
}

const FULL_WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Bugundan (KST) boshlab `count` kun. Groomer'lar ishlamaydigan kunlar disabled.
export const bookingDays = (groomers: Groomer[], now: Date = new Date(), count = BOOKING_DAYS_SHOWN): BookingDay[] => {
  const workDays = new Set(
    groomers.filter((g) => g.groomerStatus === GroomerStatus.ACTIVE).flatMap((g) => g.workDays),
  );
  const today = kstDateKey(now);
  return Array.from({ length: count }, (_, i) => {
    const date = addDaysToKey(today, i);
    const weekday = weekdayOfKey(date);
    const [, m, d] = date.split("-").map(Number);
    return {
      date,
      weekday: WEEKDAYS[weekday],
      day: d,
      month: MONTHS[m - 1],
      label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : WEEKDAYS[weekday],
      fullLabel: `${FULL_WEEKDAYS[weekday]}, ${MONTHS[m - 1]} ${d}`,
      disabled: !workDays.has(weekday),
    };
  });
};

// Sana kaliti bron oynasida va ko'rsatiladigan kunlar ichidami (URL'dan kelgan qiymat uchun).
export const isBookableDate = (key: string, now: Date = new Date(), count = BOOKING_DAYS_SHOWN): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const diff = daysBetweenKeys(kstDateKey(now), key);
  return Number.isInteger(diff) && diff >= 0 && diff < count;
};

// "Tue, Dec 12" (KST kaliti bo'yicha).
export const formatDayKey = (key: string): string => {
  const [, m, d] = key.split("-").map(Number);
  return `${WEEKDAYS[weekdayOfKey(key)]}, ${MONTHS[m - 1]} ${d}`;
};

// ISO vaqt -> "Sat, Dec 12, 2026" (KST) — bron kartochkasi uchun (o'tgan bronlar boshqa yilda bo'lishi mumkin).
export const formatBookingDate = (iso: string): string => {
  const key = kstDateKey(new Date(iso));
  return `${formatDayKey(key)}, ${key.slice(0, 4)}`;
};

/** VAQTLAR */

const kstHourMinute = (iso: string): { hour: number; minute: number } => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: KST_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return { hour: get("hour"), minute: get("minute") };
};

// "10:00" (KST, 24 soatlik).
export const formatSlotTime = (iso: string): string => {
  const { hour, minute } = kstHourMinute(iso);
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
};

// "10:00–11:30"
export const formatTimeRange = (startAt: string, endAt: string): string =>
  `${formatSlotTime(startAt)}–${formatSlotTime(endAt)}`;

export type SlotGroupKey = "morning" | "afternoon" | "evening";
export const SLOT_GROUP_LABELS: Record<SlotGroupKey, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
};

// 12:00 gacha — ertalab, 17:00 gacha — kunduz, qolgani — kechqurun (KST).
export const slotGroupOf = (startAt: string): SlotGroupKey => {
  const { hour } = kstHourMinute(startAt);
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
};

export interface SlotGroup {
  key: SlotGroupKey;
  label: string;
  slots: AvailableSlot[];
}

// Bo'sh vaqtlarni guruhlaydi. "Any groomer" (groomerId yo'q) holatida bir vaqtni bir necha groomer taklif qilsa —
// bitta tugma qoladi (backend groomer nomi bo'yicha saralagan, birinchisi olinadi). Bo'sh guruhlar qaytmaydi.
export const groupSlots = (slots: AvailableSlot[], groomerId?: string): SlotGroup[] => {
  const seen = new Set<string>();
  const filtered = [...slots]
    .filter((slot) => !groomerId || slot.groomerId === groomerId)
    .sort((a, b) => a.startAt.localeCompare(b.startAt) || a.groomerName.localeCompare(b.groomerName))
    .filter((slot) => {
      if (seen.has(slot.startAt)) return false;
      seen.add(slot.startAt);
      return true;
    });
  return (Object.keys(SLOT_GROUP_LABELS) as SlotGroupKey[])
    .map((key) => ({ key, label: SLOT_GROUP_LABELS[key], slots: filtered.filter((s) => slotGroupOf(s.startAt) === key) }))
    .filter((group) => group.slots.length > 0);
};

/** NARX VA DAVOMIYLIK */

// Pet o'lchami bo'yicha xizmat narxi va davomiyligi (backend: service.servicePricing[pet.petSize]).
export const sizeOption = (service: Pick<Service, "servicePricing">, size: PetSize): SizeOption | null =>
  service.servicePricing?.[size] ?? null;

/** BRON QADAMLARI (/book?step=...&petId=...) */

export const BOOK_STEPS = ["pet", "service", "date", "time", "confirm"] as const;
export type BookStep = (typeof BOOK_STEPS)[number];
export const BOOK_STEP_LABELS: Record<BookStep, string> = {
  pet: "Pet",
  service: "Service",
  date: "Date",
  time: "Time",
  confirm: "Confirm",
};

export interface BookSelection {
  petId?: string;
  serviceId?: string;
  date?: string;
  groomerId?: string; // tanlangan groomer filtri; yo'q = "Any groomer"
  startAt?: string; //   tanlangan vaqt (availability javobidagi qiymat aynan)
  slotGroomerId?: string; // shu vaqtni olgan groomer (Any bo'lsa ham aniq groomer bilan yaratiladi)
}

export interface BookQuery extends BookSelection {
  step: BookStep;
}

const SELECTION_KEYS: (keyof BookSelection)[] = ["petId", "serviceId", "date", "groomerId", "startAt", "slotGroomerId"];

export const parseBookQuery = (search: string): BookQuery => {
  const params = new URLSearchParams(search);
  const query: BookQuery = { step: "pet" };
  const step = params.get("step");
  if (step && (BOOK_STEPS as readonly string[]).includes(step)) query.step = step as BookStep;
  SELECTION_KEYS.forEach((key) => {
    const value = params.get(key)?.trim();
    if (value) query[key] = value;
  });
  return query;
};

export const buildBookQuery = (query: BookQuery): string => {
  const params = new URLSearchParams();
  params.set("step", query.step);
  SELECTION_KEYS.forEach((key) => {
    const value = query[key];
    if (value) params.set(key, value);
  });
  return `?${params.toString()}`;
};

// Tanlovlar bo'yicha birinchi tugallanmagan qadam.
export const firstIncompleteStep = (sel: BookSelection): BookStep => {
  if (!sel.petId) return "pet";
  if (!sel.serviceId) return "service";
  if (!sel.date) return "date";
  if (!sel.startAt || !sel.slotGroomerId) return "time";
  return "confirm";
};

// URL'dagi qadam oldingi tanlovlarsiz ochilmaydi: so'ralgan va birinchi tugallanmagan qadamning kichigi.
export const resolveStep = (requested: BookStep, sel: BookSelection): BookStep => {
  const limit = firstIncompleteStep(sel);
  return BOOK_STEPS.indexOf(requested) <= BOOK_STEPS.indexOf(limit) ? requested : limit;
};

// Tanlov o'zgarganda unga bog'liq keyingi tanlovlar tozalanadi (masalan, pet almashsa davomiylik o'zgaradi -> vaqt qayta tanlanadi).
export const changeSelection = (sel: BookSelection, patch: Partial<BookSelection>): BookSelection => {
  const next = { ...sel, ...patch };
  const changed = (key: keyof BookSelection) => key in patch && patch[key] !== sel[key];
  if (changed("petId") || changed("serviceId") || changed("date") || changed("groomerId")) {
    if (!("startAt" in patch)) delete next.startAt;
    if (!("slotGroomerId" in patch)) delete next.slotGroomerId;
  }
  return next;
};

/** MENING BRONLARIM: tab'lar */

export type BookingTab = "upcoming" | "past" | "cancelled";

export const BOOKING_TABS: { key: BookingTab; label: string }[] = [
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Past" },
  { key: "cancelled", label: "Cancelled" },
];

// Aktiv statuslar (BOOKED, CHECKED_IN) — kelgusi; CANCELLED — bekor; qolgani (DONE, NO_SHOW) — o'tgan.
export const bookingTabOf = (status: BookingStatus): BookingTab => {
  if (ACTIVE_BOOKING_STATUSES.includes(status)) return "upcoming";
  if (status === BookingStatus.CANCELLED) return "cancelled";
  return "past";
};

export const BOOKING_TAB_STATUSES: Record<BookingTab, BookingStatus[]> = {
  upcoming: Object.values(BookingStatus).filter((s) => bookingTabOf(s) === "upcoming"),
  past: Object.values(BookingStatus).filter((s) => bookingTabOf(s) === "past"),
  cancelled: Object.values(BookingStatus).filter((s) => bookingTabOf(s) === "cancelled"),
};

// Kelgusi — eng yaqini tepada; qolganlari — eng yangisi tepada (backend getMyBookings saralashi bilan bir xil).
export const BOOKING_TAB_DIRECTION: Record<BookingTab, 1 | -1> = { upcoming: 1, past: -1, cancelled: -1 };

export const parseBookingTab = (value: string | null): BookingTab =>
  value === "past" || value === "cancelled" ? value : "upcoming";

// /bookings?tab=past&page=2 — tab va sahifa URL'da (Back ishlaydi).
export interface BookingsQuery {
  tab: BookingTab;
  page: number;
}

export const parseBookingsQuery = (search: string): BookingsQuery => {
  const params = new URLSearchParams(search);
  const page = Number(params.get("page"));
  return { tab: parseBookingTab(params.get("tab")), page: Number.isInteger(page) && page > 0 ? page : 1 };
};

export const buildBookingsQuery = ({ tab, page }: BookingsQuery): string => {
  const params = new URLSearchParams();
  if (tab !== "upcoming") params.set("tab", tab);
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `?${search}` : "";
};

// Backend /booking/my bitta status bilan filtrlaydi. Bir tab'da bir nechta status bo'lsa, har biridan kamida
// page*size+1 ta olib (lists), shu yerda birlashtiramiz: saralash -> kerakli sahifa -> keyingisi bormi.
export const mergeBookingPages = <B extends Pick<Booking, "_id" | "startAt">>(
  lists: B[][],
  direction: 1 | -1,
  page: number,
  size: number,
): { items: B[]; hasNext: boolean } => {
  const merged = lists
    .flat()
    .sort(
      (a, b) =>
        direction * (new Date(a.startAt).getTime() - new Date(b.startAt).getTime()) ||
        direction * a._id.localeCompare(b._id),
    );
  const start = (page - 1) * size;
  return { items: merged.slice(start, start + size), hasNext: merged.length > start + size };
};

/** BEKOR QILISH */

// Bekor qilish: BOOKING_TRANSITIONS ruxsat bersa VA boshlanishiga CANCEL_LIMIT_MINUTES (120) dan ko'p qolgan bo'lsa.
export const cancelState = (
  booking: Pick<Booking, "bookingStatus" | "startAt">,
  now: Date = new Date(),
): "allowed" | "tooLate" | "notAllowed" => {
  if (!BOOKING_TRANSITIONS[booking.bookingStatus]?.includes(BookingStatus.CANCELLED)) return "notAllowed";
  const minutesLeft = (new Date(booking.startAt).getTime() - now.getTime()) / 60000;
  return minutesLeft >= CANCEL_LIMIT_MINUTES ? "allowed" : "tooLate";
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  [BookingStatus.BOOKED]: "Booked",
  [BookingStatus.CHECKED_IN]: "Checked in",
  [BookingStatus.DONE]: "Done",
  [BookingStatus.CANCELLED]: "Cancelled",
  [BookingStatus.NO_SHOW]: "No-show",
};
