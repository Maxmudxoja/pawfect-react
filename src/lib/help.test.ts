// lib/help.ts: salon ish vaqti groomer jadvallaridan (seed'dagi jadval bilan).
import { GroomerStatus } from "./enums/service_enum";
import { salonHours } from "./help";

const groomer = (workDays: number[], workStart: string, workEnd: string, groomerStatus = GroomerStatus.ACTIVE) => ({
  groomerStatus,
  workDays,
  workStart,
  workEnd,
});

describe("salonHours", () => {
  it("merges days with the same hours and marks closed days", () => {
    const rows = salonHours([
      groomer([2, 3, 4, 5, 6], "10:00", "19:00"), // Mina
      groomer([3, 4, 5, 6, 0], "11:00", "20:00"), // Jisoo
      groomer([2, 4, 6], "10:00", "18:00"), //       Hyun
    ]);
    expect(rows).toEqual([
      { days: "Mon", hours: "Closed" },
      { days: "Tue", hours: "10:00–19:00" },
      { days: "Wed–Sat", hours: "10:00–20:00" },
      { days: "Sun", hours: "11:00–20:00" },
    ]);
  });

  it("ignores inactive groomers", () => {
    const rows = salonHours([
      groomer([1, 2, 3, 4, 5, 6, 0], "09:00", "21:00", GroomerStatus.INACTIVE),
      groomer([6, 0], "10:00", "16:00"),
    ]);
    expect(rows).toEqual([
      { days: "Mon–Fri", hours: "Closed" },
      { days: "Sat, Sun", hours: "10:00–16:00" },
    ]);
  });
});
