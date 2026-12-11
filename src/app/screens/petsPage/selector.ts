// PETS PAGE SELECTOR'lari.
import { createSelector } from "reselect";
import { AppRootState } from "../../../lib/types/screen";

const selectPetsPage = (state: AppRootState) => state.petsPage;

export const retrievePets = createSelector(selectPetsPage, (petsPage) => petsPage.pets);

export const retrieveChosenPet = createSelector(selectPetsPage, (petsPage) => petsPage.chosenPet);
