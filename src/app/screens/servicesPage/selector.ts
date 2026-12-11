// SERVICES PAGE SELECTOR'lari.
import { createSelector } from "reselect";
import { AppRootState } from "../../../lib/types/screen";

const selectServicesPage = (state: AppRootState) => state.servicesPage;

export const retrieveServices = createSelector(selectServicesPage, (servicesPage) => servicesPage.services);
