/** REACT APP STATE */

import { Booking } from "./booking";
import { Member } from "./member";
import { Notification } from "./notification";
import { Order } from "./orders";
import { Pet } from "./pet";
import { Product } from "./product";
import { Groomer, Service } from "./service";

/** REACT APP STATE*/
export interface AppRootState {
  homePage: HomePageState;
  productsPage: ProductsPageState;
  ordersPage: OrderPageState;
  petsPage: PetsPageState;
  servicesPage: ServicesPageState;
  bookingsPage: BookingsPageState;
  notificationsPage: NotificationsPageState;
}

/** HOMEPAGE*/
export interface HomePageState {
  popularProducts: Product[]; // eng ko'p ko'rilgan mahsulotlar
  newProducts: Product[]; //     yangi mahsulotlar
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
  orders: Order[]; // faol tab (status) va sahifadagi buyurtmalar
}

/** PETS PAGE */

export interface PetsPageState {
  pets: Pet[]; //            /pets ro'yxati
  chosenPet: Pet | null; //  /pets/:id va tahrirlash
}

/** SERVICES PAGE */

export interface ServicesPageState {
  services: Service[];
}


/** BOOKINGS PAGE */

export interface BookingsPageState {
  bookings: Booking[]; // faol tab va sahifadagi bronlar (bir nechta status birlashtirilgan)
}

/** NOTIFICATIONS PAGE */

export interface NotificationsPageState {
  notifications: Notification[]; // faol tab (All / Unread) va sahifadagi bildirishnomalar
}
