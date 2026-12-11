// NOTIFICATIONS PAGE SLICE: faol tab (All / Unread) va sahifadagi bildirishnomalar.
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { NotificationsPageState } from "../../../lib/types/screen";
import { Notification } from "../../../lib/types/notification";

const initialState: NotificationsPageState = {
  notifications: [],
};

const notificationsPageSlice = createSlice({
  name: "notificationsPage",
  initialState,
  reducers: {
    setNotifications: (state, action: PayloadAction<Notification[]>) => {
      state.notifications = action.payload;
    },
  },
});

export const { setNotifications } = notificationsPageSlice.actions;

const NotificationsPageReducer = notificationsPageSlice.reducer;

export default NotificationsPageReducer;
