// SERVICES PAGE SLICE: barcha ACTIVE xizmatlar (narx jadvali bilan).
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ServicesPageState } from "../../../lib/types/screen";
import { Service } from "../../../lib/types/service";

const initialState: ServicesPageState = {
  services: [],
};

const servicesPageSlice = createSlice({
  name: "servicesPage",
  initialState,
  reducers: {
    setServices: (state, action: PayloadAction<Service[]>) => {
      state.services = action.payload;
    },
  },
});

export const { setServices } = servicesPageSlice.actions;

const ServicesPageReducer = servicesPageSlice.reducer;

export default ServicesPageReducer;
