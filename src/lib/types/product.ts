// Mahsulot type'lari — backend src/libs/types/product.ts ga mos.
import {
  ProductCollection,
  ProductSortField,
  ProductStatus,
  ProductTarget,
} from "../enums/product_enum";

export interface Product {
  _id: string;
  productStatus: ProductStatus;
  productCollection: ProductCollection;
  productTarget: ProductTarget;
  productName: string;
  productBrand?: string;
  productPrice: number;
  productLeftCount: number;
  productWeightKg?: number;
  productDesc?: string;
  productImages: string[];
  productViews: number;
  createdAt: string;
  updatedAt: string;
}

// GET /product/all query'si.
export interface ProductInquiry {
  order: ProductSortField;
  page: number;
  limit: number;
  productCollection?: ProductCollection;
  productTarget?: ProductTarget;
  search?: string;
}
