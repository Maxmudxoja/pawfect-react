// ORDER SERVICE: /order/* endpoint'lari (login shart — cookie api.ts orqali boradi).
import api from "./api";
import {
  Order,
  OrderInquiry,
  OrderItemInput,
  OrderUpdateInput,
} from "../../lib/types/orders";
import { CartItem } from "../../lib/types/search";

class OrderService {
  // POST /order/create — body: FAQAT [{ productId, itemQuantity }]. Narx, yetkazish va jami summani server hisoblaydi.
  public async createOrder(input: CartItem[]): Promise<Order> {
    try {
      const orderItems: OrderItemInput[] = input.map((cartItem: CartItem) => ({
        productId: cartItem._id,
        itemQuantity: cartItem.quantity,
      }));

      const result = await api.post<Order>("/order/create", orderItems);
      return result.data;
    } catch (err) {
      console.log("Error, createOrder: ", err);
      throw err;
    }
  }

  // GET /order/all — mening buyurtmalarim (page, limit, ixtiyoriy orderStatus).
  public async getMyOrders(input: OrderInquiry): Promise<Order[]> {
    try {
      const result = await api.get<Order[]>("/order/all", { params: input });
      return result.data;
    } catch (err) {
      console.log("Error, getMyOrders: ", err);
      throw err;
    }
  }

  // POST /order/update — faqat ruxsat etilgan o'tish (ORDER_TRANSITIONS), aks holda backend 400 qaytaradi.
  public async updateOrder(input: OrderUpdateInput): Promise<Order> {
    try {
      const result = await api.post<Order>("/order/update", input);
      return result.data;
    } catch (err) {
      console.log("Error, updateOrder: ", err);
      throw err;
    }
  }
}

export default OrderService;
