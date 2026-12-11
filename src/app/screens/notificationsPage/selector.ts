// NOTIFICATIONS PAGE SELECTOR'lari.
import { createSelector } from "reselect";
import { AppRootState } from "../../../lib/types/screen";

const selectNotificationsPage = (state: AppRootState) => state.notificationsPage;

export const retrieveNotifications = createSelector(
  selectNotificationsPage,
  (notificationsPage) => notificationsPage.notifications,
);
