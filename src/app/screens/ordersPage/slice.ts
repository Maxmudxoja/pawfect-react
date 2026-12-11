// ORDERS PAGE SLICE: faol tab'dagi buyurtmalar (faqat ko'rinib turgan status yuklanadi).
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { OrderPageState } from "../../../lib/types/screen";
import { Order } from "../../../lib/types/orders";

const initialState: OrderPageState = {
  orders: [],
};

const ordersPageSlice = createSlice({
  name: "ordersPage",
  initialState,
  reducers: {
    setOrders: (state, action: PayloadAction<Order[]>) => {
      state.orders = action.payload;
    },
  },
});

export const { setOrders } = ordersPageSlice.actions;

const OrdersPageReducer = ordersPageSlice.reducer;

export default OrdersPageReducer;
