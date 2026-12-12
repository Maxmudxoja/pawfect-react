// BOOKINGS PAGE SLICE: mening bronlarim — faol tab va sahifadagi bronlar.
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { BookingsPageState } from "../../../lib/types/screen";
import { Booking } from "../../../lib/types/booking";

const initialState: BookingsPageState = {
  bookings: [],
};

const bookingsPageSlice = createSlice({
  name: "bookingsPage",
  initialState,
  reducers: {
    setBookings: (state, action: PayloadAction<Booking[]>) => {
      state.bookings = action.payload;
    },
  },
});

export const { setBookings } = bookingsPageSlice.actions;

const BookingsPageReducer = bookingsPageSlice.reducer;

export default BookingsPageReducer;
