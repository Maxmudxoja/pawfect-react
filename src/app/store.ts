import { configureStore, ThunkAction, Action } from "@reduxjs/toolkit";

import HomePageReducer from "./screens/homePage/slice";
import reduxLogger from "redux-logger";
import ProductPageReducer from "./screens/productsPage/slice";
import OrdersPageReducer from "./screens/ordersPage/slice";
import PetsPageReducer from "./screens/petsPage/slice";
import ServicesPageReducer from "./screens/servicesPage/slice";
import BookingsPageReducer from "./screens/bookingsPage/slice";
import NotificationsPageReducer from "./screens/notificationsPage/slice";

export const store = configureStore({
  middleware: (getDefaultMiddleware) =>
    //@ts-ignore
    getDefaultMiddleware().concat(reduxLogger),
  reducer: {
    homePage: HomePageReducer,
    productsPage: ProductPageReducer,
    ordersPage: OrdersPageReducer,
    petsPage: PetsPageReducer,
    servicesPage: ServicesPageReducer,
    bookingsPage: BookingsPageReducer,
    notificationsPage: NotificationsPageReducer,
  },
});

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;
export type AppThunk<ReturnType = void> = ThunkAction<
  ReturnType,
  RootState,
  unknown,
  Action<string>
>;
