// Bron type'lari — backend src/libs/types/booking.ts ga mos.
import { BookingScope, BookingStatus } from "../enums/booking_enum";
import { PetSize } from "../enums/pet_enum";
import { Pet } from "./pet";
import { Groomer, Service } from "./service";

export interface Booking {
  _id: string;
  memberId: string;
  petId: string;
  serviceId: string;
  groomerId: string;
  bookingStatus: BookingStatus;
  startAt: string;
  endAt: string;
  petSizeAtBooking: PetSize; // snapshot
  bookingPrice: number; //      snapshot
  bookingDurationMin: number; // snapshot
  memberRequest?: string;
  groomerNote?: string;
  createdAt: string;
  updatedAt: string;

  /** $lookup natijasi (GET /booking/my) */
  petData: Pet[];
  serviceData: Service[];
  groomerData: Groomer[];
}

// POST /booking/create body. Narx, davomiylik, endAt yuborilmaydi — server hisoblaydi.
export interface BookingInput {
  petId: string;
  serviceId: string;
  groomerId: string;
  startAt: string; // availability javobidagi qiymat aynan, masalan "2026-12-12T10:00:00+09:00"
  memberRequest?: string;
}

// GET /booking/availability query'si.
export interface AvailabilityInquiry {
  serviceId: string;
  petId: string;
  date: string; // "YYYY-MM-DD" (KST)
  groomerId?: string;
}

// GET /booking/availability javobidagi bitta bo'sh vaqt (KST, "+09:00" bilan).
export interface AvailableSlot {
  groomerId: string;
  groomerName: string;
  startAt: string;
  endAt: string;
}

// GET /booking/my query'si: bookingStatus YOKI scope (ikkalasi birga -> 400).
export interface BookingInquiry {
  page: number;
  limit: number;
  bookingStatus?: BookingStatus;
  scope?: BookingScope;
}
