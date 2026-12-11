// PRODUCTS PAGE SLICE: Shop ro'yxati, tanlangan mahsulot va o'xshash mahsulotlar.
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ProductsPageState } from "../../../lib/types/screen";
import { Product } from "../../../lib/types/product";

const initialState: ProductsPageState = {
  products: [],
  chosenProduct: null,
  relatedProducts: [],
};

const productsPageSlice = createSlice({
  name: "productsPage",
  initialState,
  reducers: {
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.products = action.payload;
    },
    setChosenProduct: (state, action: PayloadAction<Product | null>) => {
      state.chosenProduct = action.payload;
    },
    setRelatedProducts: (state, action: PayloadAction<Product[]>) => {
      state.relatedProducts = action.payload;
    },
  },
});

export const { setProducts, setChosenProduct, setRelatedProducts } = productsPageSlice.actions;

const ProductPageReducer = productsPageSlice.reducer;

export default ProductPageReducer;
