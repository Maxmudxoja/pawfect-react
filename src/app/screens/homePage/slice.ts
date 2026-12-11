// HOME PAGE SLICE: bosh sahifa ma'lumotlari (mahsulotlar, xizmatlar, groomer'lar, top userlar).
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { HomePageState } from "../../../lib/types/screen";
import { Product } from "../../../lib/types/product";
import { Groomer, Service } from "../../../lib/types/service";
import { Member } from "../../../lib/types/member";

const initialState: HomePageState = {
  popularProducts: [],
  newProducts: [],
  services: [],
  groomers: [],
  topUsers: [],
};

const homePageSlice = createSlice({
  name: "homePage",
  initialState,
  reducers: {
    setPopularProducts: (state, action: PayloadAction<Product[]>) => {
      state.popularProducts = action.payload;
    },
    setNewProducts: (state, action: PayloadAction<Product[]>) => {
      state.newProducts = action.payload;
    },
    setServices: (state, action: PayloadAction<Service[]>) => {
      state.services = action.payload;
    },
    setGroomers: (state, action: PayloadAction<Groomer[]>) => {
      state.groomers = action.payload;
    },
    setTopUsers: (state, action: PayloadAction<Member[]>) => {
      state.topUsers = action.payload;
    },
  },
});

export const {
  setPopularProducts,
  setNewProducts,
  setServices,
  setGroomers,
  setTopUsers,
} = homePageSlice.actions;

const HomePageReducer = homePageSlice.reducer;

export default HomePageReducer;
