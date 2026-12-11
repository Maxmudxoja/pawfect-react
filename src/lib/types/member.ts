// Member type'lari — backend src/libs/types/member.ts ga mos (ObjectId -> string, Date -> ISO string).
import { MemberStatus, MemberType } from "../enums/member_enum";

// Backend qaytaradigan member (parol hech qachon kelmaydi).
export interface Member {
  _id: string;
  memberType: MemberType;
  memberStatus: MemberStatus;
  memberNick: string;
  memberPhone: string;
  memberAddress?: string;
  memberDesc?: string;
  memberImage?: string;
  memberPoints: number;
  createdAt: string;
  updatedAt: string;
}

// POST /member/signup body. memberType / status / points yuborilmaydi — server o'zi belgilaydi.
export interface MemberInput {
  memberNick: string;
  memberPhone: string;
  memberPassword: string;
  memberAddress?: string;
  memberDesc?: string;
}

// POST /member/login body.
export interface LoginInput {
  memberNick: string;
  memberPassword: string;
}

// POST /member/update (multipart). Parol bu yerda yo'q — backend uni qabul qilmaydi.
// memberImage — yangi tanlangan fayl (bo'lmasa rasm o'zgarmaydi).
export interface MemberUpdateInput {
  memberNick?: string;
  memberPhone?: string;
  memberAddress?: string;
  memberDesc?: string;
  memberImage?: File;
}
