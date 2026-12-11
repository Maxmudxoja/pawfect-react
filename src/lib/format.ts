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
