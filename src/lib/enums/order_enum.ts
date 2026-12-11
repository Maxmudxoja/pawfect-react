// Buyurtma enum'lari va konstantalari — backend src/libs/enums/order_enum.ts bilan bir xil.

// PAUSE = to'lanmagan (yangi buyurtma), PROCESS = to'langan / jarayonda, FINISH = qabul qilindi, DELETE = bekor qilindi.
export enum OrderStatus {
  PAUSE = "PAUSE",
  PROCESS = "PROCESS",
  FINISH = "FINISH",
  DELETE = "DELETE",
}

// User qila oladigan o'tishlar (boshqasini backend 400 bilan rad etadi). UI faqat shu tugmalarni ko'rsatadi.
export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PAUSE]: [OrderStatus.PROCESS, OrderStatus.DELETE],
  [OrderStatus.PROCESS]: [OrderStatus.FINISH],
  [OrderStatus.FINISH]: [],
  [OrderStatus.DELETE]: [],
};

// Yetkazish (wonda). Savatda faqat KO'RSATISH uchun; haqiqiy summani server hisoblaydi.
export const FREE_DELIVERY_MIN = 50000;
export const DELIVERY_FEE = 3000;

// Bitta mahsulotdan maksimal soni va buyurtmadagi maksimal qatorlar soni.
export const ORDER_ITEM_MAX_QUANTITY = 99;
export const ORDER_MAX_LINES = 20;

// GET /order/all: standart va maksimal limit.
export const ORDER_LIST_DEFAULT_LIMIT = 10;
export const ORDER_LIST_MAX_LIMIT = 50;

// Buyurtma to'langanda (PAUSE -> PROCESS) member'ga shuncha ball qo'shiladi (backend OrderService).
export const POINTS_PER_PAID_ORDER = 1;
