// Member enum'lari — backend src/libs/enums/member_enum.ts bilan bir xil.

// USER = uy hayvoni egasi (shu SPA foydalanuvchisi), SHOP = salon egasi/admin (faqat bitta, admin panelda ishlaydi).
export enum MemberType {
  USER = "USER",
  SHOP = "SHOP",
}

// ACTIVE = faol, BLOCK = bloklangan (login qila olmaydi), DELETE = o'chirilgan.
export enum MemberStatus {
  ACTIVE = "ACTIVE",
  BLOCK = "BLOCK",
  DELETE = "DELETE",
}
