// lib/basket.ts: savat mantiqi — qo'shish, miqdor chegaralari, o'chirish, localStorage'ni xavfsiz o'qish, jami.
import { CartItem } from "./types/search";
import {
  addItem,
  addResultMessage,
  cartTotals,
  deleteItem,
  loadCart,
  maxQuantityFor,
  removeOne,
} from "./basket";

const item = (overrides: Partial<CartItem> = {}): CartItem => ({
  _id: "p1",
  quantity: 1,
  name: "Kong Classic Toy",
  price: 15000,
  image: "",
  stock: 5,
  ...overrides,
});

describe("addItem", () => {
  it("adds a new line", () => {
    const { cart, result } = addItem([], item());
    expect(result).toBe("added");
    expect(cart).toEqual([item()]);
  });

  it("merges the same product and keeps the newest price and stock", () => {
    const first = addItem([], item()).cart;
    const { cart, result } = addItem(first, item({ quantity: 2, price: 16000, stock: 8 }));
    expect(result).toBe("added");
    expect(cart).toHaveLength(1);
    expect(cart[0]).toMatchObject({ quantity: 3, price: 16000, stock: 8 });
  });

  it("caps quantity at stock and reports 'limited'", () => {
    const start = [item({ quantity: 4 })];
    const { cart, result } = addItem(start, item({ quantity: 3 }));
    expect(result).toBe("limited");
    expect(cart[0].quantity).toBe(5);
  });

  it("caps a new line at stock", () => {
    const { cart, result } = addItem([], item({ quantity: 9, stock: 2 }));
    expect(result).toBe("limited");
    expect(cart[0].quantity).toBe(2);
  });

  it("does not add a sold-out product", () => {
    const { cart, result } = addItem([], item({ stock: 0 }));
    expect(result).toBe("limited");
    expect(cart).toEqual([]);
  });

  it("caps at the backend maximum of 99 when stock is unknown", () => {
    const { cart } = addItem([], item({ quantity: 150, stock: undefined }));
    expect(cart[0].quantity).toBe(99);
    expect(maxQuantityFor({ stock: 500 })).toBe(99);
  });

  it("rejects a 21st product line with 'full'", () => {
    const cart = Array.from({ length: 20 }, (_, i) => item({ _id: `p${i}` }));
    const result = addItem(cart, item({ _id: "new" }));
    expect(result.result).toBe("full");
    expect(result.cart).toBe(cart);
  });

  it("treats a missing or invalid quantity as 1", () => {
    expect(addItem([], item({ quantity: 0 })).cart[0].quantity).toBe(1);
  });
});

describe("removeOne / deleteItem", () => {
  const cart = [item({ quantity: 2 }), item({ _id: "p2" })];

  it("removeOne lowers the quantity, then drops the line at zero", () => {
    expect(removeOne(cart, "p1")[0].quantity).toBe(1);
    expect(removeOne(cart, "p2").map((i) => i._id)).toEqual(["p1"]);
  });

  it("deleteItem removes the whole line", () => {
    expect(deleteItem(cart, "p1").map((i) => i._id)).toEqual(["p2"]);
  });

  it("does not mutate the original cart", () => {
    removeOne(cart, "p1");
    deleteItem(cart, "p1");
    expect(cart[0].quantity).toBe(2);
    expect(cart).toHaveLength(2);
  });
});

describe("loadCart", () => {
  it("returns an empty cart for missing or corrupted values", () => {
    expect(loadCart(null)).toEqual([]);
    expect(loadCart("{not json")).toEqual([]);
    expect(loadCart('{"_id":"p1"}')).toEqual([]);
    expect(loadCart("null")).toEqual([]);
  });

  it("keeps valid lines and drops broken ones", () => {
    const raw = JSON.stringify([
      item(),
      { _id: "bad-quantity", quantity: -1, price: 100 },
      { _id: 7, quantity: 1, price: 100 },
      null,
      { _id: "no-name", quantity: 2, price: 500 },
    ]);
    const cart = loadCart(raw);
    expect(cart.map((i) => i._id)).toEqual(["p1", "no-name"]);
    expect(cart[1]).toEqual({ _id: "no-name", quantity: 2, name: "", price: 500, image: "" });
  });

  it("caps stored quantities and the number of lines", () => {
    const many = Array.from({ length: 25 }, (_, i) => item({ _id: `p${i}`, quantity: 9, stock: 3 }));
    const cart = loadCart(JSON.stringify(many));
    expect(cart).toHaveLength(20);
    expect(cart[0].quantity).toBe(3);
  });
});

describe("cartTotals (display only)", () => {
  it("is zero for an empty cart", () => {
    expect(cartTotals([])).toEqual({ count: 0, itemsPrice: 0, deliveryFee: 0, total: 0 });
  });

  it("charges ₩3,000 delivery under ₩50,000", () => {
    expect(cartTotals([item({ quantity: 2, price: 12000 }), item({ _id: "p2" })])).toEqual({
      count: 3,
      itemsPrice: 39000,
      deliveryFee: 3000,
      total: 42000,
    });
  });

  it("is free from ₩50,000", () => {
    expect(cartTotals([item({ price: 50000 })]).deliveryFee).toBe(0);
  });
});

describe("addResultMessage", () => {
  it("explains each result", () => {
    expect(addResultMessage("added", "Toy")).toBe("Toy added to cart.");
    expect(addResultMessage("full", "Toy")).toMatch(/up to 20/);
    expect(addResultMessage("limited", "Toy")).toMatch(/maximum available quantity of Toy/);
  });
});
