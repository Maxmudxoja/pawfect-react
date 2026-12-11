// BUYURTMALAR SAHIFASI YORDAMCHILARI (sof funksiyalar): tab nomlari, ruxsat etilgan tugmalar va URL query.
// Tugmalar FAQAT ORDER_TRANSITIONS dan olinadi — backend ruxsat bermagan o'tish UI'da ko'rinmaydi.
import { ORDER_TRANSITIONS, OrderStatus } from "./enums/order_enum";
import { Order } from "./types/orders";

// Tab tartibi va nomlari (backend status -> foydalanuvchi tili).
export const ORDER_TABS: { status: OrderStatus; label: string }[] = [
  { status: OrderStatus.PAUSE, label: "Unpaid" },
  { status: OrderStatus.PROCESS, label: "Processing" },
  { status: OrderStatus.FINISH, label: "Completed" },
  { status: OrderStatus.DELETE, label: "Cancelled" },
];

export const orderStatusLabel = (status: OrderStatus): string =>
  ORDER_TABS.find((tab) => tab.status === status)?.label ?? status;

export interface OrderAction {
  to: OrderStatus;
  label: string; //        tugma matni
  confirmTitle: string;
  confirmText: string; //  tasdiqlash tugmasi
  done: string; //         muvaffaqiyat xabari
  danger?: boolean; //     bekor qilish — ikkinchi darajali ko'rinish
}

const ACTIONS: Record<OrderStatus, Omit<OrderAction, "to">> = {
  [OrderStatus.PROCESS]: {
    label: "Pay",
    confirmTitle: "Pay for this order?",
    confirmText: "Pay now",
    done: "Payment complete. We're preparing your order.",
  },
  [OrderStatus.DELETE]: {
    label: "Cancel order",
    confirmTitle: "Cancel this order?",
    confirmText: "Cancel order",
    done: "Your order has been cancelled.",
    danger: true,
  },
  [OrderStatus.FINISH]: {
    label: "Confirm received",
    confirmTitle: "Did you receive this order?",
    confirmText: "Yes, received",
    done: "Thanks! The order is marked as completed.",
  },
  [OrderStatus.PAUSE]: {
    label: "Pause",
    confirmTitle: "Pause this order?",
    confirmText: "Pause",
    done: "Order paused.",
  },
};

// Joriy statusdan ruxsat etilgan amallar; asosiy amal (to'lash / qabul qilish) birinchi, bekor qilish oxirida.
export const orderActions = (status: OrderStatus): OrderAction[] =>
  (ORDER_TRANSITIONS[status] ?? [])
    .map((to) => ({ to, ...ACTIONS[to] }))
    .sort((a, b) => Number(Boolean(a.danger)) - Number(Boolean(b.danger)));

// Server hisoblagan summalardan: mahsulotlar = jami - yetkazish.
export const orderSubtotal = (order: Pick<Order, "orderTotal" | "orderDelivery">): number =>
  order.orderTotal - order.orderDelivery;

// Qisqa buyurtma raqami (id oxirgi 6 belgisi, katta harf) — faqat ko'rsatish uchun.
export const shortOrderId = (id: string): string => id.slice(-6).toUpperCase();

/** URL: /orders?status=PROCESS&page=2 */
export interface OrdersQuery {
  status: OrderStatus;
  page: number;
}

export const parseOrdersQuery = (search: string): OrdersQuery => {
  const params = new URLSearchParams(search);
  const status = params.get("status");
  const page = Number(params.get("page"));
  return {
    status:
      status && (Object.values(OrderStatus) as string[]).includes(status)
        ? (status as OrderStatus)
        : OrderStatus.PAUSE,
    page: Number.isInteger(page) && page >= 1 && page <= 10000 ? page : 1,
  };
};

export const buildOrdersQuery = ({ status, page }: OrdersQuery): string => {
  const params = new URLSearchParams();
  if (status !== OrderStatus.PAUSE) params.set("status", status);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `?${query}` : "";
};
