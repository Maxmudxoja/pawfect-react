// HELP: salon qoidalari (Burak'dagi "terms" o'rniga, Pawfect uchun qayta yozilgan). Raqamlar — backend konstantalaridan.
import { CANCEL_LIMIT_MINUTES, NO_SHOW_AFTER_MINUTES } from "../enums/booking_enum";

export const SALON_RULES: string[] = [
  "Book only for pets saved in your account, and keep their size, allergies and vaccinations up to date — the price and the groomer's care depend on them.",
  `Please arrive on time. You can cancel online up to ${CANCEL_LIMIT_MINUTES / 60} hours before the start; later changes go through the salon.`,
  `If you haven't checked in ${NO_SHOW_AFTER_MINUTES} minutes after the start, the booking can be marked as a no-show.`,
  "Bring pets that are healthy and vaccinated. Tell us about anything the groomer should know in the booking note.",
  "Shop orders are confirmed once paid. Paid orders can't be cancelled online.",
  "Treat our groomers and other guests with respect. The salon may block accounts that misuse bookings or orders.",
];
