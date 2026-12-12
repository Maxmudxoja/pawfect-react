// Mahsulot enum'lari va konstantalari — backend src/libs/enums/product_enum.ts bilan bir xil.

// PAUSE = sotuvda emas, PROCESS = sotuvda (SPA'da faqat shular keladi), DELETE = o'chirilgan.
export enum ProductStatus {
  PAUSE = "PAUSE",
  PROCESS = "PROCESS",
  DELETE = "DELETE",
}

// Do'kon bo'limlari.
export enum ProductCollection {
  FOOD = "FOOD", //           사료: asosiy ozuqa
  SNACK = "SNACK", //         간식
  TOY = "TOY", //             장난감
  CARE = "CARE", //           shampun, tish pastasi, vitamin
  ACCESSORY = "ACCESSORY", // bo'yinbog', kiyim, idish, to'shak
}

// Mahsulot kimga mo'ljallangan. Filtrda DOG / CAT tanlansa backend ALL mahsulotlarni ham qo'shib qaytaradi.
export enum ProductTarget {
  DOG = "DOG",
  CAT = "CAT",
  ALL = "ALL",
}

// GET /product/all: standart va maksimal limit, qidiruv matnining maksimal uzunligi.
export const PRODUCT_LIST_DEFAULT_LIMIT = 8;
export const PRODUCT_LIST_MAX_LIMIT = 50;
export const PRODUCT_SEARCH_MAX_LENGTH = 50;

// Saralash maydonlari: createdAt (yangisi oldin, standart), productPrice (arzondan qimmatga), productViews (ko'p ko'rilgani oldin).
export const PRODUCT_SORT_FIELDS = [
  "createdAt",
  "productPrice",
  "productViews",
] as const;
export type ProductSortField = (typeof PRODUCT_SORT_FIELDS)[number];

// Qoldiq shu songa teng yoki kam bo'lsa "Only N left" ko'rsatiladi (backend admin'dagi "kam qolgan" chegarasi bilan bir xil).
export const LOW_STOCK_THRESHOLD = 3;
