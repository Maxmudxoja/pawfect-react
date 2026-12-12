// SAVAT MANTIQI: sof funksiyalar (React'siz) — useBasket shularni ishlatadi, testlar ham shularni tekshiradi.
// Narx faqat ko'rsatish uchun; haqiqiy summa, yetkazish va qoldiqni server buyurtma paytida tekshiradi.
import { CartItem } from "./types/search";
import {
  DELIVERY_FEE,
  FREE_DELIVERY_MIN,
  ORDER_ITEM_MAX_QUANTITY,
  ORDER_MAX_LINES,
} from "./enums/order_enum";

export const CART_STORAGE_KEY = "cartData";

// added = qo'shildi; limited = qoldiq yoki 99 ta chegarasiga yetdi (to'liq qo'shilmadi); full = 20 xil mahsulot chegarasi.
export type AddResult = "added" | "limited" | "full";

// Bitta qatorning maksimal miqdori: ma'lum qoldiq va backend chegarasi (99) ning kichigi.
export const maxQuantityFor = (item: Pick<CartItem, "stock">): number =>
  Math.max(0, Math.min(item.stock ?? ORDER_ITEM_MAX_QUANTITY, ORDER_ITEM_MAX_QUANTITY));

// input.quantity tacha qo'shadi (mahsulot sahifasidan bir nechta, kartochkadan 1 ta).
export const addItem = (
  cart: CartItem[],
  input: CartItem,
): { cart: CartItem[]; result: AddResult } => {
  const wanted = Math.max(1, Math.floor(input.quantity || 1));
  const existing = cart.find((item) => item._id === input._id);

  if (existing) {
    // Nom, narx, rasm va qoldiq eng so'nggi ma'lumot bilan yangilanadi.
    const merged = { ...existing, ...input };
    const max = maxQuantityFor(merged);
    const quantity = Math.min(existing.quantity + wanted, max);
    const result: AddResult = existing.quantity + wanted > max ? "limited" : "added";
    return {
      cart: cart.map((item) => (item._id === input._id ? { ...merged, quantity } : item)),
      result,
    };
  }

  if (cart.length >= ORDER_MAX_LINES) return { cart, result: "full" };
  const max = maxQuantityFor(input);
  if (max === 0) return { cart, result: "limited" };
  const quantity = Math.min(wanted, max);
  return {
    cart: [...cart, { ...input, quantity }],
    result: quantity < wanted ? "limited" : "added",
  };
};

// Miqdorni 1 taga kamaytiradi; 0 bo'lsa qator o'chadi.
export const removeOne = (cart: CartItem[], id: string): CartItem[] =>
  cart.flatMap((item) => {
    if (item._id !== id) return [item];
    return item.quantity > 1 ? [{ ...item, quantity: item.quantity - 1 }] : [];
  });

export const deleteItem = (cart: CartItem[], id: string): CartItem[] =>
  cart.filter((item) => item._id !== id);

// localStorage qiymatini o'qiydi. Buzilgan JSON yoki noto'g'ri shakl ilovani yiqitmaydi — yaroqli qatorlar qoladi.
export const loadCart = (raw: string | null): CartItem[] => {
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter(
      (item: any): item is CartItem =>
        item !== null &&
        typeof item === "object" &&
        typeof item._id === "string" &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        typeof item.price === "number" &&
        Number.isFinite(item.price),
    )
    .map((item) => ({
      _id: item._id,
      quantity: Math.min(item.quantity, maxQuantityFor(item)) || 1,
      name: typeof item.name === "string" ? item.name : "",
      price: item.price,
      image: typeof item.image === "string" ? item.image : "",
      ...(typeof item.stock === "number" ? { stock: item.stock } : {}),
    }))
    .slice(0, ORDER_MAX_LINES);
};

// Savat jami (ko'rsatish uchun): backend qoidasi bilan bir xil — 50 000₩ dan bepul yetkazish, aks holda 3 000₩.
export const cartTotals = (cart: CartItem[]) => {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const itemsPrice = cart.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const deliveryFee = itemsPrice === 0 || itemsPrice >= FREE_DELIVERY_MIN ? 0 : DELIVERY_FEE;
  return { count, itemsPrice, deliveryFee, total: itemsPrice + deliveryFee };
};

// addItem natijasi uchun foydalanuvchiga xabar.
export const addResultMessage = (result: AddResult, name: string): string => {
  if (result === "added") return `${name} added to cart.`;
  if (result === "full") return `Your cart can hold up to ${ORDER_MAX_LINES} different products.`;
  return `You already have the maximum available quantity of ${name} in your cart.`;
};
