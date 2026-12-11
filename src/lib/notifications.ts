// BILDIRISHNOMA YORDAMCHILARI (sof funksiyalar, React'siz): nisbiy vaqt ("2 h ago"), o'qilmaganlar belgisi ("9+"),
// turiga qarab ikonka va havola, matn (notificationData'dan; bo'lmasa backend'ning zaxira matni) va /notifications URL'i.
// Bildirishnomalarni backend ishlari (src/jobs) yozadi: VACCINE_DUE — refId = petId, BOOKING_* — refId = bookingId.
import { NotificationType } from "./enums/notification_enum";
import { Notification } from "./types/notification";
import { KST_TIME_ZONE, formatDate, splitServiceName } from "./format";
import { formatBookingDate, formatSlotTime } from "./booking";

/** NISBIY VAQT */

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// "just now", "5 min ago", "2 h ago", "3 d ago"; bir haftadan eskisi — sana (KST): "Dec 3" yoki boshqa yil bo'lsa "Dec 3, 2025".
export const relativeTime = (iso: string, now: Date = new Date()): string => {
  const diff = now.getTime() - new Date(iso).getTime();
  if (diff < MINUTE) return "just now"; // soat farqi tufayli kelajakdagi vaqt ham shu yerga tushadi
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)} min ago`;
  if (diff < DAY) return `${Math.floor(diff / HOUR)} h ago`;
  if (diff < 7 * DAY) return `${Math.floor(diff / DAY)} d ago`;

  const year = (date: Date) => new Intl.DateTimeFormat("en-US", { timeZone: KST_TIME_ZONE, year: "numeric" }).format(date);
  const sameYear = year(new Date(iso)) === year(now);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: KST_TIME_ZONE,
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  }).format(new Date(iso));
};

/** O'QILMAGANLAR BELGISI */

// Navbar belgisi 9 tagacha son, undan ko'pi "9+". Shuning uchun o'qilmaganlar UNREAD_FETCH_LIMIT ta so'raladi:
// 10 ta kelsa — "9+" (backend son qaytarmaydi, ro'yxat qaytaradi).
export const UNREAD_BADGE_MAX = 9;
export const UNREAD_FETCH_LIMIT = UNREAD_BADGE_MAX + 1;
export const NOTIFICATION_POLL_MS = 60 * 1000;
export const NOTIFICATION_MENU_SIZE = 5;
export const NOTIFICATIONS_PAGE_SIZE = 10;

export const unreadBadge = (count: number): string | null =>
  count <= 0 ? null : count > UNREAD_BADGE_MAX ? `${UNREAD_BADGE_MAX}+` : String(count);

/** TURI -> IKONKA, HAVOLA, MATN */

export type NotificationIconKey = "vaccine" | "booking" | "missed" | "info";

export const notificationIcon = (type: NotificationType | string): NotificationIconKey => {
  switch (type) {
    case NotificationType.VACCINE_DUE:
      return "vaccine";
    case NotificationType.BOOKING_REMINDER:
      return "booking";
    case NotificationType.BOOKING_NO_SHOW:
      return "missed";
    default:
      return "info"; // backend kelajakda yangi tur qo'shsa ham UI yiqilmaydi
  }
};

// Bosilganda qayerga o'tiladi: emlash -> pet sahifasi, ertangi bron -> kelgusi bronlar, kelmadi -> o'tgan bronlar.
// Bog'lanish bo'lmasa (refId yo'q yoki noma'lum tur) — null (faqat o'qilgan deb belgilanadi).
export const notificationLink = (n: Pick<Notification, "notificationType" | "notificationRefId">): string | null => {
  switch (n.notificationType) {
    case NotificationType.VACCINE_DUE:
      return n.notificationRefId ? `/pets/${n.notificationRefId}` : "/pets";
    case NotificationType.BOOKING_REMINDER:
      return "/bookings";
    case NotificationType.BOOKING_NO_SHOW:
      return "/bookings?tab=past";
    default:
      return null;
  }
};

export interface NotificationText {
  title: string;
  body: string;
}

// Matnni notificationData'dan tuzamiz (vaqt KST'da); kerakli maydon bo'lmasa — backend'ning inglizcha zaxira matni.
export const notificationText = (
  n: Pick<Notification, "notificationType" | "notificationTitle" | "notificationMessage" | "notificationData">,
): NotificationText => {
  const d = n.notificationData ?? {};
  const fallback = { title: n.notificationTitle, body: n.notificationMessage };
  const service = d.serviceName ? splitServiceName(d.serviceName).en : "grooming";

  switch (n.notificationType) {
    case NotificationType.VACCINE_DUE:
      if (!d.petName || !d.vaccineName || !d.nextDueAt) return fallback;
      return {
        title: "Vaccination due soon",
        body: `${d.petName}'s ${d.vaccineName} vaccination is due on ${formatDate(d.nextDueAt)}.`,
      };
    case NotificationType.BOOKING_REMINDER:
      if (!d.petName || !d.startAt) return fallback;
      return {
        title: "Grooming tomorrow",
        body: `${d.petName}'s ${service}${d.groomerName ? ` with ${d.groomerName}` : ""} is tomorrow at ${formatSlotTime(
          d.startAt,
        )} KST.`,
      };
    case NotificationType.BOOKING_NO_SHOW:
      if (!d.petName || !d.startAt) return fallback;
      return {
        title: "Missed appointment",
        body: `${d.petName}'s ${service} on ${formatBookingDate(d.startAt)} at ${formatSlotTime(
          d.startAt,
        )} KST was marked as a no-show.`,
      };
    default:
      return fallback;
  }
};

/** /notifications URL'i */

export type NotificationsTab = "all" | "unread";

export interface NotificationsQuery {
  tab: NotificationsTab;
  page: number;
}

export const parseNotificationsQuery = (search: string): NotificationsQuery => {
  const params = new URLSearchParams(search);
  const page = Number(params.get("page"));
  return {
    tab: params.get("tab") === "unread" ? "unread" : "all",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
};

export const buildNotificationsQuery = ({ tab, page }: NotificationsQuery): string => {
  const params = new URLSearchParams();
  if (tab === "unread") params.set("tab", tab);
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `?${search}` : "";
};
