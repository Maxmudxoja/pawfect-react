// Ko'rsatish uchun formatlash yordamchilari. Hamma vaqt Koreya vaqtida (KST) ko'rsatiladi.
import { Product } from "./types/product";

export const KST_TIME_ZONE = "Asia/Seoul";

// 12500 -> "₩12,500"
export const formatKRW = (amount: number): string =>
  `₩${Math.round(amount).toLocaleString("en-US")}`;

// Mahsulot kartasidagi kichik yorliq: og'irlik bo'lsa "2 kg", bo'lmasa kimga mo'ljallangani ("DOG", "CAT", "ALL").
export const productTag = (product: Product): string =>
  product.productWeightKg ? `${product.productWeightKg} kg` : product.productTarget;

// ISO sana -> "Dec 12, 2026" (KST).
export const formatDate = (iso: string): string =>
  new Intl.DateTimeFormat("en-US", {
    timeZone: KST_TIME_ZONE,
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(iso));

// ISO sana -> "Dec 12, 2026, 10:30" (KST, 24 soatlik).
export const formatDateTime = (iso: string): string =>
  new Intl.DateTimeFormat("en-US", {
    timeZone: KST_TIME_ZONE,
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(iso));

/** XIZMAT VA GROOMER YORDAMCHILARI */

// Backend xizmat nomi "전체 미용 (Full grooming)" ko'rinishida: koreyscha + qavs ichida inglizcha.
// Qavs bo'lmasa butun nom inglizcha deb olinadi.
export const splitServiceName = (name: string): { en: string; ko?: string } => {
  const match = name.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  if (!match) return { en: name.trim() };
  return { ko: match[1].trim() || undefined, en: match[2].trim() };
};

// Xizmatning eng arzon narxi va davomiylik oralig'i (barcha pet o'lchamlari bo'yicha).
export const servicePriceRange = (
  pricing: Record<string, { price: number; durationMin: number }>,
) => {
  const options = Object.values(pricing ?? {});
  if (options.length === 0) return null;
  const prices = options.map((o) => o.price);
  const minutes = options.map((o) => o.durationMin);
  return {
    minPrice: Math.min(...prices),
    minMinutes: Math.min(...minutes),
    maxMinutes: Math.max(...minutes),
  };
};

// 90 -> "1 h 30 min", 60 -> "1 h", 30 -> "30 min".
export const formatMinutes = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
};

export const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
// Hafta dushanbadan boshlanadigan tartib (Koreyada odatiy): 1..6, 0.
export const MONDAY_FIRST = [1, 2, 3, 4, 5, 6, 0];

// Groomer ish kunlari (0 = yakshanba): [2,3,4,5,6] -> "Tue–Sat", [3,4,5,6,0] -> "Wed–Sun", [2,4,6] -> "Tue, Thu, Sat".
// Ketma-ket 3 va undan ko'p kun "A–B" ko'rinishida qisqartiriladi.
export const formatWorkDays = (days: number[]): string => {
  const set = new Set(days);
  const ordered = MONDAY_FIRST.filter((d) => set.has(d));
  if (ordered.length === 7) return "Every day";

  const runs: number[][] = [];
  for (const day of ordered) {
    const last = runs[runs.length - 1];
    const prevIndex = last ? MONDAY_FIRST.indexOf(last[last.length - 1]) : -2;
    if (last && MONDAY_FIRST.indexOf(day) === prevIndex + 1) last.push(day);
    else runs.push([day]);
  }

  return runs
    .map((run) =>
      run.length >= 3
        ? `${WEEKDAY_SHORT[run[0]]}–${WEEKDAY_SHORT[run[run.length - 1]]}`
        : run.map((d) => WEEKDAY_SHORT[d]).join(", "),
    )
    .join(", ");
};

/** MAHSULOT YORDAMCHILARI */

// Mahsulot kimga mo'ljallangani: "For dogs", "For cats", "For dogs & cats".
export const productTargetLabel = (target: string): string => {
  if (target === "DOG") return "For dogs";
  if (target === "CAT") return "For cats";
  return "For dogs & cats";
};

// Og'irlik: 1 kg dan kami grammda ("500 g"), qolgani kg da ("1.5 kg").
export const formatWeight = (kg: number): string =>
  kg < 1 ? `${Math.round(kg * 1000)} g` : `${Number(kg.toFixed(2))} kg`;
