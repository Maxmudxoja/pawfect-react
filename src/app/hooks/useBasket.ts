// useBasket: savat holati + localStorage. Mantiq lib/basket.ts dagi sof funksiyalarda.
// localStorage ishlamasa (masalan, xususiy rejim) yoki qiymat buzilgan bo'lsa — savat bo'sh boshlanadi, ilova yiqilmaydi.
import { useState } from "react";
import { CartItem } from "../../lib/types/search";
import {
  AddResult,
  CART_STORAGE_KEY,
  addItem,
  deleteItem,
  loadCart,
  removeOne,
} from "../../lib/basket";

const readStorage = (): CartItem[] => {
  try {
    return loadCart(localStorage.getItem(CART_STORAGE_KEY));
  } catch {
    return [];
  }
};

const writeStorage = (cart: CartItem[]) => {
  try {
    if (cart.length === 0) localStorage.removeItem(CART_STORAGE_KEY);
    else localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // saqlab bo'lmadi — savat faqat shu sessiyada qoladi
  }
};

const useBasket = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>(readStorage);

  const update = (next: CartItem[]) => {
    setCartItems(next);
    writeStorage(next);
  };

  // input.quantity tacha qo'shadi. Natija: added / limited / full (xabar uchun).
  const onAdd = (input: CartItem): AddResult => {
    const { cart, result } = addItem(cartItems, input);
    if (cart !== cartItems) update(cart);
    return result;
  };

  const onRemove = (input: CartItem) => update(removeOne(cartItems, input._id));

  const onDelete = (input: CartItem) => update(deleteItem(cartItems, input._id));

  const onDeleteAll = () => update([]);

  return { cartItems, onAdd, onRemove, onDelete, onDeleteAll };
};

export default useBasket;
