// lib/format.ts: ₩ narx, KST sana/vaqt va xizmat/groomer ko'rsatish yordamchilari.
import {
  formatDate,
  formatDateTime,
  formatKRW,
  formatMinutes,
  formatWeight,
  formatWorkDays,
  productTargetLabel,
  servicePriceRange,
  splitServiceName,
} from "./format";

describe("formatKRW", () => {
  it("formats won with thousands separators", () => {
    expect(formatKRW(12500)).toBe("₩12,500");
    expect(formatKRW(1250000)).toBe("₩1,250,000");
    expect(formatKRW(0)).toBe("₩0");
  });

  it("rounds fractions (won has no minor unit)", () => {
    expect(formatKRW(999.6)).toBe("₩1,000");
  });
});

describe("KST dates", () => {
  // 2026-12-12 16:30 UTC = 2026-12-13 01:30 KST: sana ham, soat ham Koreya vaqtida bo'lishi kerak.
  const lateUtc = "2026-12-12T16:30:00.000Z";

  it("formatDate uses the Seoul calendar day", () => {
    expect(formatDate(lateUtc)).toBe("Dec 13, 2026");
  });

  it("formatDateTime shows 24-hour Seoul time", () => {
    expect(formatDateTime(lateUtc)).toBe("Dec 13, 2026, 01:30");
  });

  it("accepts offsets returned by the API", () => {
    expect(formatDateTime("2026-12-12T10:00:00+09:00")).toBe("Dec 12, 2026, 10:00");
  });
});

describe("splitServiceName", () => {
  it("splits 'Korean (English)' names", () => {
    expect(splitServiceName("전체 미용 (Full grooming)")).toEqual({ ko: "전체 미용", en: "Full grooming" });
  });

  it("treats names without brackets as English", () => {
    expect(splitServiceName("  Bath only ")).toEqual({ en: "Bath only" });
  });
});

describe("servicePriceRange", () => {
  it("returns the lowest price ('from ₩') and the duration range", () => {
    const range = servicePriceRange({
      SMALL: { price: 40000, durationMin: 60 },
      MEDIUM: { price: 55000, durationMin: 90 },
      LARGE: { price: 70000, durationMin: 120 },
    });
    expect(range).toEqual({ minPrice: 40000, minMinutes: 60, maxMinutes: 120 });
    expect(`from ${formatKRW(range!.minPrice)}`).toBe("from ₩40,000");
  });

  it("returns null when there is no pricing", () => {
    expect(servicePriceRange({})).toBeNull();
  });
});

describe("formatMinutes", () => {
  it.each([
    [30, "30 min"],
    [60, "1 h"],
    [90, "1 h 30 min"],
    [150, "2 h 30 min"],
  ])("%i -> %s", (minutes, expected) => {
    expect(formatMinutes(minutes)).toBe(expected);
  });
});

describe("formatWorkDays", () => {
  it.each<[number[], string]>([
    [[2, 3, 4, 5, 6], "Tue–Sat"],
    [[3, 4, 5, 6, 0], "Wed–Sun"],
    [[2, 4, 6], "Tue, Thu, Sat"],
    [[0, 1, 2, 3, 4, 5, 6], "Every day"],
    [[1, 2, 5], "Mon, Tue, Fri"],
    [[6, 2, 4, 3], "Tue–Thu, Sat"],
    [[], ""],
  ])("%j -> %s", (days, expected) => {
    expect(formatWorkDays(days)).toBe(expected);
  });
});

describe("product labels", () => {
  it("productTargetLabel", () => {
    expect(productTargetLabel("DOG")).toBe("For dogs");
    expect(productTargetLabel("CAT")).toBe("For cats");
    expect(productTargetLabel("ALL")).toBe("For dogs & cats");
  });

  it("formatWeight", () => {
    expect(formatWeight(0.5)).toBe("500 g");
    expect(formatWeight(1.5)).toBe("1.5 kg");
    expect(formatWeight(2)).toBe("2 kg");
  });
});
