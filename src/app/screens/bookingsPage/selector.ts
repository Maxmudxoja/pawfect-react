// BOOKINGS PAGE SELECTOR'lari.
import { createSelector } from "reselect";
import { AppRootState } from "../../../lib/types/screen";

const selectBookingsPage = (state: AppRootState) => state.bookingsPage;

export const retrieveBookings = createSelector(selectBookingsPage, (bookingsPage) => bookingsPage.bookings);
