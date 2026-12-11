// Buyurtma type'lari — backend src/libs/types/order.ts ga mos.
import { OrderStatus } from "../enums/order_enum";
import { Product } from "./product";

// POST /order/create body elementi: FAQAT qaysi mahsulot va nechta. Narxni server bazadan oladi.
export interface OrderItemInput {
  productId: string;
  itemQuantity: number;
}

export interface OrderItem {
  _id: string;
  itemQuantity: number;
  itemPrice: number; // buyurtma yaratilgan paytdagi narx (snapshot)
  orderId: string;
  productId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  _id: string;
  orderTotal: number;
  orderDelivery: number;
  orderStatus: OrderStatus;
  memberId: string;
  createdAt: string;
  updatedAt: string;

  /** $lookup natijasi */
  orderItems: OrderItem[];
  productData: Product[];
}

// GET /order/all query'si.
export interface OrderInquiry {
  page: number;
  limit: number;
  orderStatus?: OrderStatus;
}

// POST /order/update body.
export interface OrderUpdateInput {
  orderId: string;
  orderStatus: OrderStatus;
}
