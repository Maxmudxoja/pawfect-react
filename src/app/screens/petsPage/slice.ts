// PETS PAGE SLICE: mening pet'larim ro'yxati va ochilgan pet.
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { PetsPageState } from "../../../lib/types/screen";
import { Pet } from "../../../lib/types/pet";

const initialState: PetsPageState = {
  pets: [],
  chosenPet: null,
};

const petsPageSlice = createSlice({
  name: "petsPage",
  initialState,
  reducers: {
    setPets: (state, action: PayloadAction<Pet[]>) => {
      state.pets = action.payload;
    },
    setChosenPet: (state, action: PayloadAction<Pet | null>) => {
      state.chosenPet = action.payload;
    },
  },
});

export const { setPets, setChosenPet } = petsPageSlice.actions;

const PetsPageReducer = petsPageSlice.reducer;

export default PetsPageReducer;
