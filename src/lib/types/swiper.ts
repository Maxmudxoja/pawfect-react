// SWIPER: biz ishlatadigan Swiper instance qismining tipi.
// Nega o'zimizniki: swiper 12 ning .d.ts fayllari bir-birini "./x.d.ts" yo'li bilan import qiladi — buni faqat
// TypeScript 5+ tushunadi. CRA 5 esa TypeScript 4 bilan ishlaydi, shuning uchun "swiper/types" bu yerda `any` bo'lib qoladi.
// Vite/TS 5 ga ko'chganda bu fayl o'rniga `import type { Swiper } from "swiper/types"` ishlatiladi.
export interface SwiperInstance {
  activeIndex: number;
  destroyed: boolean;
  slideTo: (index: number) => void;
  slideNext: () => void;
  slidePrev: () => void;
  autoplay: { start: () => void; stop: () => void };
}
