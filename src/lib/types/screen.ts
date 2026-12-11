/** REACT APP STATE */

import { Member } from "./member";
import { Order } from "./orders";
import { Product } from "./product";
import { Groomer, Service } from "./service";

/** REACT APP STATE*/
export interface AppRootState {
  homePage: HomePageState;
  productsPage: ProductsPageState;
  ordersPage: OrderPageState;
}

/** HOMEPAGE*/
export interface HomePageState {
  popularProducts: Product[]; // Burak: popularDishes
  newProducts: Product[]; //     Burak: newDishes
  services: Service[];
  groomers: Groomer[];
  topUsers: Member[];
}

/** PRODUCT PAGE*/

export interface ProductsPageState {
  products: Product[]; //        Shop ro'yxatining joriy sahifasi
  chosenProduct: Product | null; // /products/:id
  relatedProducts: Product[]; // shu kategoriyadan boshqa mahsulotlar
}

/** ORDERS PAGE*/

export interface OrderPageState {
  pausedOrders: Order[];
  processOrders: Order[];
  finishedOrders: Order[];
}
