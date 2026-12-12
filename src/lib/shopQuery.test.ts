// lib/shopQuery.ts: Shop filtrlari <-> URL query va backend so'rovi.
import { ProductCollection, ProductTarget } from "./enums/product_enum";
import {
  DEFAULT_SHOP_FILTERS,
  buildShopQuery,
  categoryLabel,
  parseShopQuery,
  toProductInquiry,
} from "./shopQuery";

describe("parseShopQuery", () => {
  it("reads valid filters", () => {
    expect(parseShopQuery("?category=TOY&target=CAT&sort=price&q=%20kong%20&page=2")).toEqual({
      category: ProductCollection.TOY,
      target: ProductTarget.CAT,
      sort: "price",
      q: "kong",
      page: 2,
    });
  });

  it("falls back to defaults for invalid values", () => {
    expect(parseShopQuery("?category=toys&target=ALL&sort=cheap&page=-3")).toEqual(DEFAULT_SHOP_FILTERS);
    expect(parseShopQuery("?page=1.5").page).toBe(1);
    expect(parseShopQuery("?sort=toString").sort).toBe("new");
  });

  it("limits search to 50 characters", () => {
    expect(parseShopQuery(`?q=${"a".repeat(80)}`).q).toHaveLength(50);
  });
});

describe("buildShopQuery", () => {
  it("omits defaults", () => {
    expect(buildShopQuery(DEFAULT_SHOP_FILTERS)).toBe("");
  });

  it("round-trips with parseShopQuery", () => {
    const search = "?category=FOOD&target=DOG&sort=popular&q=lamb+rice&page=3";
    expect(buildShopQuery(parseShopQuery(search))).toBe(search);
  });
});

describe("toProductInquiry", () => {
  it("maps UI sort names to backend fields and drops empty filters", () => {
    expect(toProductInquiry(DEFAULT_SHOP_FILTERS, 12)).toEqual({ page: 1, limit: 12, order: "createdAt" });
    expect(
      toProductInquiry({ category: ProductCollection.CARE, target: ProductTarget.DOG, sort: "popular", q: "shampoo", page: 2 }, 12),
    ).toEqual({
      page: 2,
      limit: 12,
      order: "productViews",
      productCollection: "CARE",
      productTarget: "DOG",
      search: "shampoo",
    });
    expect(toProductInquiry({ ...DEFAULT_SHOP_FILTERS, sort: "price" }, 12).order).toBe("productPrice");
  });
});

it("categoryLabel", () => {
  expect(categoryLabel(ProductCollection.ACCESSORY)).toBe("Accessory");
});
