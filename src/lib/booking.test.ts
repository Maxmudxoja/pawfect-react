// lib/booking.ts: 14 kunlik sanalar va ish kunlari (KST, kun almashish chegarasi), vaqtlarni guruhlash,
// o'lcham bo'yicha narx/davomiylik, bron qadamlari va status -> tab.
import { BookingStatus } from "./enums/booking_enum";
import { GroomerStatus } from "./enums/service_enum";
import { PetSize } from "./enums/pet_enum";
import { AvailableSlot } from "./types/booking";
import { Groomer } from "./types/service";
import {
  BOOKING_TAB_STATUSES,
  addDaysToKey,
  bookingDays,
  bookingTabOf,
  buildBookQuery,
  buildBookingsQuery,
  formatBookingDate,
  parseBookingsQuery,
  cancelState,
  changeSelection,
  firstIncompleteStep,
  formatDayKey,
  formatSlotTime,
  groupSlots,
  isBookableDate,
  mergeBookingPages,
  parseBookQuery,
  resolveStep,
  sizeOption,
  slotGroupOf,
  weekdayOfKey,
} from "./booking";

const groomer = (name: string, workDays: number[], status = GroomerStatus.ACTIVE): Groomer => ({
  _id: name,
  groomerName: name,
  groomerStatus: status,
  workDays,
  workStart: "10:00",
  workEnd: "19:00",
});

describe("booking days (KST)", () => {
  // 2026-12-13 (yakshanba) 23:30 KST = 14:30 UTC.
  const sundayNight = new Date("2026-12-13T14:30:00Z");

  it("starts today in Korea and lists 14 days", () => {
    const days = bookingDays([groomer("Mina", [2, 3, 4, 5, 6])], sundayNight);
    expect(days).toHaveLength(14);
    expect(days[0]).toMatchObject({ date: "2026-12-13", weekday: "Sun", label: "Today" });
    expect(days[1]).toMatchObject({ date: "2026-12-14", label: "Tomorrow" });
    expect(days[13].date).toBe("2026-12-26");
  });

  it("switches day at midnight KST, not UTC", () => {
    // 15:00 UTC = 00:00 KST dushanba: UTC'da hali yakshanba.
    const days = bookingDays([], new Date("2026-12-13T15:00:00Z"));
    expect(days[0]).toMatchObject({ date: "2026-12-14", weekday: "Mon" });
  });

  it("disables days when no active groomer works", () => {
    const days = bookingDays(
      [groomer("Mina", [2, 3, 4, 5, 6]), groomer("Jisoo", [3, 4, 5, 6, 0]), groomer("Off", [1], GroomerStatus.INACTIVE)],
      sundayNight,
    );
    const byWeekday = Object.fromEntries(days.slice(0, 7).map((d) => [d.weekday, d.disabled]));
    expect(byWeekday).toEqual({ Sun: false, Mon: true, Tue: false, Wed: false, Thu: false, Fri: false, Sat: false });
  });

  it("validates dates from the URL against the window", () => {
    expect(isBookableDate("2026-12-13", sundayNight)).toBe(true);
    expect(isBookableDate("2026-12-26", sundayNight)).toBe(true);
    expect(isBookableDate("2026-12-27", sundayNight)).toBe(false);
    expect(isBookableDate("2026-12-12", sundayNight)).toBe(false);
    expect(isBookableDate("tomorrow", sundayNight)).toBe(false);
  });

  it("date key helpers", () => {
    expect(addDaysToKey("2026-12-31", 1)).toBe("2027-01-01");
    expect(weekdayOfKey("2026-12-13")).toBe(0);
    expect(formatDayKey("2026-12-15")).toBe("Tue, Dec 15");
  });
});

describe("slots", () => {
  const slot = (time: string, groomerName: string): AvailableSlot => ({
    groomerId: groomerName.toLowerCase(),
    groomerName,
    startAt: `2026-12-15T${time}:00+09:00`,
    endAt: `2026-12-15T${time}:00+09:00`,
  });

  it("formats and groups by KST time of day", () => {
    expect(formatSlotTime("2026-12-15T01:30:00Z")).toBe("10:30");
    expect(slotGroupOf("2026-12-15T11:30:00+09:00")).toBe("morning");
    expect(slotGroupOf("2026-12-15T12:00:00+09:00")).toBe("afternoon");
    expect(slotGroupOf("2026-12-15T16:30:00+09:00")).toBe("afternoon");
    expect(slotGroupOf("2026-12-15T17:00:00+09:00")).toBe("evening");
  });

  const slots = [slot("10:00", "Mina"), slot("10:00", "Jisoo"), slot("13:00", "Mina"), slot("18:00", "Jisoo")];

  it("'Any groomer' keeps one button per time (first groomer by name)", () => {
    const groups = groupSlots(slots);
    expect(groups.map((g) => g.key)).toEqual(["morning", "afternoon", "evening"]);
    expect(groups[0].slots).toHaveLength(1);
    expect(groups[0].slots[0].groomerName).toBe("Jisoo");
  });

  it("filters by groomer and drops empty groups", () => {
    const groups = groupSlots(slots, "mina");
    expect(groups.map((g) => [g.key, g.slots.length])).toEqual([
      ["morning", 1],
      ["afternoon", 1],
    ]);
    expect(groupSlots([], undefined)).toEqual([]);
  });
});

it("sizeOption picks price and duration for the pet size", () => {
  const service = {
    servicePricing: {
      SMALL: { price: 40000, durationMin: 90 },
      MEDIUM: { price: 55000, durationMin: 120 },
      LARGE: { price: 70000, durationMin: 150 },
    },
  };
  expect(sizeOption(service, PetSize.MEDIUM)).toEqual({ price: 55000, durationMin: 120 });
  expect(sizeOption({ servicePricing: {} as any }, PetSize.LARGE)).toBeNull();
});

describe("book steps", () => {
  it("round-trips the URL", () => {
    const search = "?step=time&petId=p1&serviceId=s1&date=2026-12-15&groomerId=g1";
    expect(buildBookQuery(parseBookQuery(search))).toBe(search);
    expect(parseBookQuery("?step=nope").step).toBe("pet");
  });

  it("never opens a step before earlier choices are made", () => {
    expect(firstIncompleteStep({ petId: "p" })).toBe("service");
    expect(resolveStep("confirm", { petId: "p", serviceId: "s" })).toBe("date");
    expect(resolveStep("service", { petId: "p", serviceId: "s", date: "d" })).toBe("service");
    expect(resolveStep("confirm", { petId: "p", serviceId: "s", date: "d", startAt: "t", slotGroomerId: "g" })).toBe(
      "confirm",
    );
  });

  it("clears the chosen time when pet, service, date or groomer changes", () => {
    const sel = { petId: "p", serviceId: "s", date: "d", startAt: "t", slotGroomerId: "g" };
    expect(changeSelection(sel, { date: "d2" })).toEqual({ petId: "p", serviceId: "s", date: "d2" });
    expect(changeSelection(sel, { date: "d" })).toEqual(sel); // o'zgarmadi
    expect(changeSelection(sel, { startAt: "t2", slotGroomerId: "g2" })).toMatchObject({ startAt: "t2" });
  });
});

describe("my bookings tabs", () => {
  it("maps statuses to tabs (active = BOOKED, CHECKED_IN)", () => {
    expect(bookingTabOf(BookingStatus.BOOKED)).toBe("upcoming");
    expect(bookingTabOf(BookingStatus.CHECKED_IN)).toBe("upcoming");
    expect(bookingTabOf(BookingStatus.DONE)).toBe("past");
    expect(bookingTabOf(BookingStatus.NO_SHOW)).toBe("past");
    expect(bookingTabOf(BookingStatus.CANCELLED)).toBe("cancelled");
    expect(BOOKING_TAB_STATUSES.upcoming).toEqual(["BOOKED", "CHECKED_IN"]);
    expect(BOOKING_TAB_STATUSES.past).toEqual(["DONE", "NO_SHOW"]);
  });

  it("merges per-status pages into one sorted page", () => {
    const b = (id: string, day: number) => ({ _id: id, startAt: `2026-12-${String(day).padStart(2, "0")}T10:00:00+09:00` });
    const done = [b("d1", 10), b("d2", 5), b("d3", 1)];
    const noShow = [b("n1", 8), b("n2", 2)];
    expect(mergeBookingPages([done, noShow], -1, 1, 2)).toEqual({ items: [b("d1", 10), b("n1", 8)], hasNext: true });
    expect(mergeBookingPages([done, noShow], -1, 3, 2)).toEqual({ items: [b("d3", 1)], hasNext: false });
    expect(mergeBookingPages([[b("x", 20)], [b("y", 15)]], 1, 1, 5).items.map((i) => i._id)).toEqual(["y", "x"]);
  });

  it("allows cancel only for BOOKED and 2+ hours ahead", () => {
    const now = new Date("2026-12-15T00:00:00+09:00");
    expect(cancelState({ bookingStatus: BookingStatus.BOOKED, startAt: "2026-12-15T02:00:00+09:00" }, now)).toBe("allowed");
    expect(cancelState({ bookingStatus: BookingStatus.BOOKED, startAt: "2026-12-15T01:59:00+09:00" }, now)).toBe("tooLate");
    expect(cancelState({ bookingStatus: BookingStatus.CHECKED_IN, startAt: "2026-12-16T10:00:00+09:00" }, now)).toBe(
      "notAllowed",
    );
  });

  it("keeps tab and page in the URL", () => {
    expect(parseBookingsQuery("")).toEqual({ tab: "upcoming", page: 1 });
    expect(parseBookingsQuery("?tab=past&page=3")).toEqual({ tab: "past", page: 3 });
    expect(parseBookingsQuery("?tab=PENDING&page=-2")).toEqual({ tab: "upcoming", page: 1 });
    expect(buildBookingsQuery({ tab: "upcoming", page: 1 })).toBe("");
    expect(buildBookingsQuery({ tab: "cancelled", page: 2 })).toBe("?tab=cancelled&page=2");
  });

  it("formats the booking day in KST with the year", () => {
    expect(formatBookingDate("2026-12-12T10:00:00+09:00")).toBe("Sat, Dec 12, 2026");
    // UTC'da hali 31-dekabr, KST'da esa 1-yanvar
    expect(formatBookingDate("2026-12-31T16:30:00Z")).toBe("Fri, Jan 1, 2027");
  });
});
