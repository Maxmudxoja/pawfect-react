// HELP YORDAMCHILARI: salon ish vaqti groomer jadvallaridan hisoblanadi (backend'da alohida "ish vaqti" maydoni yo'q):
// har hafta kuni uchun shu kuni ishlaydigan ACTIVE groomer'larning eng erta boshlanishi va eng kech tugashi.
// Bir xil vaqtli ketma-ket kunlar birlashtiriladi: "Wed–Sat 10:00–20:00", hech kim ishlamasa "Closed".
import { GroomerStatus } from "./enums/service_enum";
import { Groomer } from "./types/service";
import { MONDAY_FIRST, WEEKDAY_SHORT } from "./format";

export interface HoursRow {
  days: string; //  "Wed–Sat" yoki "Tue"
  hours: string; // "10:00–20:00" yoki "Closed"
}

export const salonHours = (groomers: Pick<Groomer, "groomerStatus" | "workDays" | "workStart" | "workEnd">[]): HoursRow[] => {
  const active = groomers.filter((g) => g.groomerStatus === GroomerStatus.ACTIVE);

  // Har kun uchun ish vaqti ("HH:mm" satrlari leksikografik taqqoslanadi).
  const hoursOf = (day: number): string => {
    const working = active.filter((g) => g.workDays.includes(day));
    if (working.length === 0) return "Closed";
    const start = working.map((g) => g.workStart).sort()[0];
    const end = working.map((g) => g.workEnd).sort()[working.length - 1];
    return `${start}–${end}`;
  };

  const runs: { days: number[]; hours: string }[] = [];
  for (const day of MONDAY_FIRST) {
    const hours = hoursOf(day);
    const last = runs[runs.length - 1];
    if (last && last.hours === hours) last.days.push(day);
    else runs.push({ days: [day], hours });
  }

  return runs.map(({ days, hours }) => ({
    days:
      days.length === 1
        ? WEEKDAY_SHORT[days[0]]
        : days.length === 2
          ? `${WEEKDAY_SHORT[days[0]]}, ${WEEKDAY_SHORT[days[1]]}`
          : `${WEEKDAY_SHORT[days[0]]}–${WEEKDAY_SHORT[days[days.length - 1]]}`,
    hours,
  }));
};
