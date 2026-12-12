// PRODUCT SERVICE: /product/* endpoint'lari.
import api from "./api";
import { Product, ProductInquiry } from "../../lib/types/product";

class ProductService {
  // GET /product/all — sotuvdagi mahsulotlar. Bo'sh qidiruv va berilmagan filtrlar yuborilmaydi
  // (axios params ularni o'zi encode qiladi, undefined qiymatlarni tashlab ketadi).
  public async getProducts(input: ProductInquiry): Promise<Product[]> {
    try {
      const params: ProductInquiry = {
        ...input,
        search: input.search?.trim() || undefined,
      };
      const result = await api.get<Product[]>("/product/all", { params });
      return result.data;
    } catch (err) {
      console.log("Error, getProducts: ", err);
      throw err;
    }
  }

  // GET /product/:id — login bo'lsa backend ko'rishni (view) hisoblaydi, shuning uchun cookie ham boradi.
  public async getProduct(productId: string): Promise<Product> {
    try {
      const result = await api.get<Product>(
        `/product/${encodeURIComponent(productId)}`,
      );
      return result.data;
    } catch (err) {
      console.log("Error, getProduct: ", err);
      throw err;
    }
  }
}

export default ProductService;
