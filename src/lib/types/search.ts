// Savatdagi bitta qator (localStorage "cartData" da saqlanadi).
// price va stock faqat KO'RSATISH uchun (qo'shilgan paytdagi qiymat); buyurtmaga faqat _id va quantity ketadi.
export interface CartItem {
  _id: string;
  quantity: number;
  name: string;
  price: number;
  image: string;
  stock?: number; // qo'shilgan paytdagi productLeftCount — miqdor undan oshmasin
}
