// HELP: FAQ matnlari (inglizcha UI). Raqamlar qo'lda yozilmaydi — backend bilan bir xil konstantalardan olinadi,
// shunda qoida o'zgarsa (masalan bekor qilish chegarasi) matn ham o'zi yangilanadi.
import {
  AUTO_NO_SHOW_AFTER_MINUTES,
  BOOKING_LEAD_MINUTES,
  CANCEL_LIMIT_MINUTES,
  NO_SHOW_AFTER_MINUTES,
  SLOT_MINUTES,
} from "../enums/booking_enum";
import { DAILY_REMINDER_HOUR, VACCINE_DUE_DAYS } from "../enums/notification_enum";
import { DELIVERY_FEE, FREE_DELIVERY_MIN, POINTS_PER_PAID_ORDER } from "../enums/order_enum";
import { PetSize } from "../enums/pet_enum";
import { BOOKING_DAYS_SHOWN } from "../booking";
import { SIZE_HINTS, SIZE_LABELS } from "../pets";
import { formatKRW, formatMinutes } from "../format";

export interface FaqItem {
  id: string;
  question: string;
  answer: string[]; // har element — alohida paragraf
}

export interface FaqSection {
  id: string;
  title: string;
  items: FaqItem[];
}

const hours = (minutes: number) => formatMinutes(minutes).replace(/ h$/, minutes === 60 ? " hour" : " hours");
const sizes = [PetSize.SMALL, PetSize.MEDIUM, PetSize.LARGE]
  .map((size) => `${SIZE_LABELS[size]} (${SIZE_HINTS[size].toLowerCase()})`)
  .join(", ");

export const FAQ_SECTIONS: FaqSection[] = [
  {
    id: "booking",
    title: "Booking & cancelling",
    items: [
      {
        id: "how-to-book",
        question: "How do I book a grooming appointment?",
        answer: [
          `Go to Grooming, press Book and pick your pet, a service, a day (we show the next ${BOOKING_DAYS_SHOWN} days) and a free time. Times come in ${SLOT_MINUTES}-minute steps and must start at least ${hours(BOOKING_LEAD_MINUTES)} from now.`,
          "Choose a groomer or leave it on “Any groomer” to see every free time.",
        ],
      },
      {
        id: "cancel",
        question: "Can I cancel or change a booking?",
        answer: [
          `Yes — cancel it in My bookings up to ${hours(CANCEL_LIMIT_MINUTES)} before the start time. After that, online cancellation closes; please call the salon.`,
          "To change the time, cancel the booking and book a new one. Cancelling frees the time for other pets straight away.",
        ],
      },
      {
        id: "late",
        question: "What happens if we're late or can't come?",
        answer: [
          `If you haven't checked in ${NO_SHOW_AFTER_MINUTES} minutes after your start time, the salon can mark the booking as a no-show. Bookings that are still not checked in ${hours(AUTO_NO_SHOW_AFTER_MINUTES)} after the start are marked as a no-show automatically.`,
          "You'll get a notification when that happens, and the booking moves to Past.",
        ],
      },
    ],
  },
  {
    id: "pricing",
    title: "Prices & pet size",
    items: [
      {
        id: "size",
        question: "How does my pet's size affect the price?",
        answer: [
          `Every service has its own price and duration for each size: ${sizes}. The Grooming page lists them all.`,
          "The price is calculated by our server from the size saved on your pet's profile when you book, so keep the size up to date. Bigger pets need more time, so they also get a longer slot.",
        ],
      },
      {
        id: "final-price",
        question: "Why is the price called “estimated” while booking?",
        answer: [
          "The final price and duration are set by the salon's server when your booking is created. You'll see them on the booking card in My bookings.",
        ],
      },
    ],
  },
  {
    id: "health",
    title: "Vaccinations & reminders",
    items: [
      {
        id: "vaccine-reminders",
        question: "How do vaccination reminders work?",
        answer: [
          "Add each vaccination with its next due date on your pet's page.",
          `Every day at ${String(DAILY_REMINDER_HOUR).padStart(2, "0")}:00 (Korea time) we send a notification when a vaccination is due within ${VACCINE_DUE_DAYS} days.`,
        ],
      },
      {
        id: "booking-reminders",
        question: "Will I get a reminder before my appointment?",
        answer: [
          `Yes — at ${String(DAILY_REMINDER_HOUR).padStart(2, "0")}:00 the day before, you'll get a reminder with the time and groomer. Find all notifications under the bell icon.`,
        ],
      },
    ],
  },
  {
    id: "shop",
    title: "Shop, payment & points",
    items: [
      {
        id: "payment",
        question: "How does payment work?",
        answer: [
          "Payment is a demo for now — no real money is taken when you press Pay. Toss Payments integration is planned.",
          "Orders stay unpaid until you pay for them, and you can cancel an unpaid order at any time. Paid orders are prepared and can't be cancelled online.",
        ],
      },
      {
        id: "delivery",
        question: "How much is delivery?",
        answer: [
          `Delivery is free for orders from ${formatKRW(FREE_DELIVERY_MIN)}; otherwise it's ${formatKRW(DELIVERY_FEE)}. The cart shows an estimate — the final total is calculated by our server.`,
        ],
      },
      {
        id: "points",
        question: "How do I earn points?",
        answer: [
          `You get ${POINTS_PER_PAID_ORDER} point for every paid shop order. Your points are shown on My page.`,
        ],
      },
    ],
  },
  {
    id: "account",
    title: "Account",
    items: [
      {
        id: "profile",
        question: "How do I change my nickname, phone or photo?",
        answer: [
          "Open My page from the menu under your avatar. The photo can be a JPEG, PNG or WebP up to 5 MB. Your nickname is also your login name.",
        ],
      },
      {
        id: "blocked",
        question: "I was logged out and can't log in again. What should I do?",
        answer: [
          "If an account breaks the salon rules, the salon can block it and you'll be logged out. Please call the salon to sort it out.",
        ],
      },
    ],
  },
];
