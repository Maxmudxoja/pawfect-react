// HOME PAGE SELECTOR'LARI: Redux state'dan bosh sahifa bo'laklarini o'qish.
import { createSelector } from "reselect";
import { AppRootState } from "../../../lib/types/screen";

const selectHomePage = (state: AppRootState) => state.homePage;

export const retrievePopularProducts = createSelector(
  selectHomePage,
  (HomePage) => HomePage.popularProducts,
);

export const retrieveNewProducts = createSelector(
  selectHomePage,
  (HomePage) => HomePage.newProducts,
);

export const retrieveServices = createSelector(
  selectHomePage,
  (HomePage) => HomePage.services,
);

export const retrieveGroomers = createSelector(
  selectHomePage,
  (HomePage) => HomePage.groomers,
);

export const retrieveTopUsers = createSelector(
  selectHomePage,
  (HomePage) => HomePage.topUsers,
);
