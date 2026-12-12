// BOOKING SERVICE: /booking/* endpoint'lari (login shart — cookie api.ts orqali boradi).
// Narx, davomiylik va endAt yuborilmaydi — ularni server xizmat va pet o'lchamidan hisoblaydi.
import api from "./api";
import { AvailabilityInquiry, AvailableSlot, Booking, BookingInput, BookingInquiry } from "../../lib/types/booking";

class BookingService {
  // GET /booking/availability — shu pet va xizmat uchun shu kungi (KST) bo'sh vaqtlar. groomerId berilmasa — hamma groomer.
  public async getAvailability(input: AvailabilityInquiry): Promise<AvailableSlot[]> {
    try {
      const result = await api.get<AvailableSlot[]>("/booking/availability", { params: input });
      return result.data;
    } catch (err) {
      console.log("Error, getAvailability: ", err);
      throw err;
    }
  }

  // POST /booking/create — body faqat { petId, serviceId, groomerId, startAt, memberRequest? }. Band vaqt -> 409.
  public async createBooking(input: BookingInput): Promise<Booking> {
    try {
      const body: BookingInput = {
        petId: input.petId,
        serviceId: input.serviceId,
        groomerId: input.groomerId,
        startAt: input.startAt,
        ...(input.memberRequest?.trim() ? { memberRequest: input.memberRequest.trim() } : {}),
      };
      const result = await api.post<Booking>("/booking/create", body);
      return result.data;
    } catch (err) {
      console.log("Error, createBooking: ", err);
      throw err;
    }
  }

  // GET /booking/my — mening bronlarim (petData, serviceData, groomerData bilan). filtr: scope (upcoming | past | cancelled) yoki bitta bookingStatus.
  public async getMyBookings(input: BookingInquiry): Promise<Booking[]> {
    try {
      const result = await api.get<Booking[]>("/booking/my", { params: input });
      return result.data;
    } catch (err) {
      console.log("Error, getMyBookings: ", err);
      throw err;
    }
  }

  // POST /booking/cancel — faqat BOOKED va boshlanishiga 120 daqiqadan ko'p qolgan bo'lsa (aks holda 400).
  public async cancelBooking(bookingId: string): Promise<Booking> {
    try {
      const result = await api.post<Booking>("/booking/cancel", { bookingId });
      return result.data;
    } catch (err) {
      console.log("Error, cancelBooking: ", err);
      throw err;
    }
  }
}

export default BookingService;
