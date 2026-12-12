// SHOP FILTRLARI <-> URL QUERY: ?category=TOY&target=CAT&sort=price&q=kong&page=2
// Filtrlar URL'da turadi — sahifani yangilash, havolani ulashish va Back tugmasi ishlaydi.
// Noto'g'ri qiymatlar e'tiborsiz qoldiriladi (standart qiymat olinadi), shunda backend'ga hech qachon 400 beradigan
// parametr ketmaydi (backend: noto'g'ri enum / page -> 400 INVALID_QUERY, qidiruv <= 50 belgi).
import {
  PRODUCT_SEARCH_MAX_LENGTH,
  ProductCollection,
  ProductSortField,
  ProductTarget,
} from "./enums/product_enum";
import { ProductInquiry } from "./types/product";

// UI'dagi saralash nomlari -> backend order maydoni.
// createdAt va productViews kamayish tartibida, productPrice o'sish tartibida (backend Product.service).
export type ShopSort = "new" | "popular" | "price";
export const SHOP_SORTS: Record<ShopSort, ProductSortField> = {
  new: "createdAt",
  popular: "productViews",
  price: "productPrice",
};

export const SHOP_SORT_LABELS: Record<ShopSort, string> = {
  new: "Newest",
  popular: "Popular",
  price: "Price: low to high",
};

// "All pets" = target filtri yo'q. DOG / CAT tanlansa backend ALL mahsulotlarni ham qo'shib qaytaradi.
export type ShopTarget = ProductTarget.DOG | ProductTarget.CAT;

export interface ShopFilters {
  category?: ProductCollection;
  target?: ShopTarget;
  sort: ShopSort;
  q: string;
  page: number;
}

export const DEFAULT_SHOP_FILTERS: ShopFilters = { sort: "new", q: "", page: 1 };

const MAX_PAGE = 10000;

export const parseShopQuery = (search: string): ShopFilters => {
  const params = new URLSearchParams(search);
  const filters: ShopFilters = { ...DEFAULT_SHOP_FILTERS };

  const category = params.get("category");
  if (category && (Object.values(ProductCollection) as string[]).includes(category))
    filters.category = category as ProductCollection;

  const target = params.get("target");
  if (target === ProductTarget.DOG || target === ProductTarget.CAT) filters.target = target;

  const sort = params.get("sort");
  if (sort && Object.prototype.hasOwnProperty.call(SHOP_SORTS, sort)) filters.sort = sort as ShopSort;

  filters.q = (params.get("q") ?? "").trim().slice(0, PRODUCT_SEARCH_MAX_LENGTH);

  const page = Number(params.get("page"));
  if (Number.isInteger(page) && page >= 1 && page <= MAX_PAGE) filters.page = page;

  return filters;
};

// Standart qiymatlar URL'ga yozilmaydi: /products toza qoladi.
export const buildShopQuery = (filters: ShopFilters): string => {
  const params = new URLSearchParams();
  if (filters.category) params.set("category", filters.category);
  if (filters.target) params.set("target", filters.target);
  if (filters.sort !== DEFAULT_SHOP_FILTERS.sort) params.set("sort", filters.sort);
  const q = filters.q.trim();
  if (q) params.set("q", q);
  if (filters.page > 1) params.set("page", String(filters.page));
  const query = params.toString();
  return query ? `?${query}` : "";
};

export const toProductInquiry = (filters: ShopFilters, limit: number): ProductInquiry => ({
  page: filters.page,
  limit,
  order: SHOP_SORTS[filters.sort],
  ...(filters.category ? { productCollection: filters.category } : {}),
  ...(filters.target ? { productTarget: filters.target } : {}),
  ...(filters.q ? { search: filters.q } : {}),
});

// Kategoriya yorlig'i: FOOD -> "Food".
export const categoryLabel = (category: ProductCollection): string =>
  category.charAt(0) + category.slice(1).toLowerCase();
