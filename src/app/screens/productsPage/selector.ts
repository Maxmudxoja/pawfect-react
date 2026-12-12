// PRODUCTS PAGE SELECTOR'lari: state.productsPage dan o'qish.
import { createSelector } from "reselect";
import { AppRootState } from "../../../lib/types/screen";

const selectProductsPage = (state: AppRootState) => state.productsPage;

export const retrieveProducts = createSelector(
  selectProductsPage,
  (productsPage) => productsPage.products,
);

export const retrieveChosenProduct = createSelector(
  selectProductsPage,
  (productsPage) => productsPage.chosenProduct,
);

export const retrieveRelatedProducts = createSelector(
  selectProductsPage,
  (productsPage) => productsPage.relatedProducts,
);
