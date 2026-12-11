// REDUX STORE: har sahifa slice'i alohida reducer. redux-logger faqat development'da (production konsoli toza).
import { configureStore, Middleware } from "@reduxjs/toolkit";
import reduxLogger from "redux-logger";
import HomePageReducer from "./screens/homePage/slice";
import ProductPageReducer from "./screens/productsPage/slice";
import OrdersPageReducer from "./screens/ordersPage/slice";
import PetsPageReducer from "./screens/petsPage/slice";
import ServicesPageReducer from "./screens/servicesPage/slice";
import BookingsPageReducer from "./screens/bookingsPage/slice";
import NotificationsPageReducer from "./screens/notificationsPage/slice";

// @types/redux-logger redux 5 tiplariga yozilgan, RTK 1 esa redux 4 da — tip mos emas, ish bir xil.
const logger = reduxLogger as unknown as Middleware;

export const store = configureStore({
  middleware: (getDefaultMiddleware) =>
    process.env.NODE_ENV === "development" ? getDefaultMiddleware().concat(logger) : getDefaultMiddleware(),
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
