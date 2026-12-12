// useBasket: React holati + localStorage. @testing-library/react 9 da renderHook yo'q (va u React 18 ni
// eski ReactDOM.render bilan ishlatadi), shuning uchun hook kichik test komponentida createRoot bilan render qilinadi.
import React from "react";
import { createRoot, Root } from "react-dom/client";
import { act } from "react-dom/test-utils";
import useBasket from "./useBasket";
import { CART_STORAGE_KEY } from "../../lib/basket";
import { CartItem } from "../../lib/types/search";

type Basket = ReturnType<typeof useBasket>;

// React 18: act() ogohlantirishlarisiz ishlashi uchun.
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;

const setup = () => {
  const ref: { current: Basket | null } = { current: null };
  function Probe() {
    ref.current = useBasket();
    return null;
  }
  root = createRoot(document.createElement("div"));
  act(() => root!.render(<Probe />));
  return () => ref.current as Basket;
};

const toy: CartItem = { _id: "p1", quantity: 1, name: "Kong Classic Toy", price: 15000, image: "", stock: 2 };
const stored = () => JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? "null");

afterEach(() => {
  act(() => root?.unmount());
  root = null;
  localStorage.clear();
  jest.restoreAllMocks();
});

it("starts empty and survives a corrupted localStorage value", () => {
  localStorage.setItem(CART_STORAGE_KEY, "{oops");
  const basket = setup();
  expect(basket().cartItems).toEqual([]);
});

it("restores a saved cart", () => {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([toy]));
  const basket = setup();
  expect(basket().cartItems).toEqual([toy]);
});

it("adds, increases up to stock, removes and saves each change", () => {
  const basket = setup();

  act(() => {
    expect(basket().onAdd(toy)).toBe("added");
  });
  expect(stored()).toEqual([toy]);

  act(() => {
    basket().onAdd(toy);
  });
  expect(basket().cartItems[0].quantity).toBe(2);

  let result = "";
  act(() => {
    result = basket().onAdd(toy); // qoldiq 2 ta
  });
  expect(result).toBe("limited");
  expect(basket().cartItems[0].quantity).toBe(2);

  act(() => basket().onRemove(toy));
  expect(stored()[0].quantity).toBe(1);

  act(() => basket().onDelete(toy));
  expect(basket().cartItems).toEqual([]);
  expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull();
});

it("clears the cart after checkout", () => {
  const basket = setup();
  act(() => {
    basket().onAdd(toy);
    basket().onAdd({ ...toy, _id: "p2" });
  });
  act(() => basket().onDeleteAll());
  expect(basket().cartItems).toEqual([]);
  expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull();
});

it("keeps working when localStorage throws", () => {
  jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("QuotaExceededError");
  });
  const basket = setup();
  act(() => {
    basket().onAdd(toy);
  });
  expect(basket().cartItems).toHaveLength(1);
});
