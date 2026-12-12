// PROFIL YORDAMCHILARI (sof funksiyalar, React'siz): telefon raqamini formatlash (010-1234-5678), profil formasi
// validatsiyasi va backend'ga ketadigan maydonlar. Backend POST /member/update faqat memberNick, memberPhone,
// memberAddress, memberDesc (+ memberImage fayli) ni qabul qiladi; nick va telefon bo'sh bo'lmasligi shart.
import { Member, MemberUpdateInput } from "./types/member";

/** TELEFON */

// Faqat raqamlar olinadi va Koreya formatiga keltiriladi: 010-1234-5678, 010-123-4567, Seul shahar raqami 02-123-4567.
// Yozish davomida ham ishlaydi ("0101" -> "010-1"), shuning uchun input onChange'da chaqiriladi.
export const formatPhone = (input: string): string => {
  const digits = input.replace(/\D/g, "").slice(0, 11);
  if (digits.startsWith("02")) {
    const d = digits.slice(0, 10);
    if (d.length <= 2) return d;
    if (d.length <= 5) return `${d.slice(0, 2)}-${d.slice(2)}`;
    if (d.length <= 9) return `${d.slice(0, 2)}-${d.slice(2, 5)}-${d.slice(5)}`;
    return `${d.slice(0, 2)}-${d.slice(2, 6)}-${d.slice(6)}`;
  }
  if (digits.length <= 3) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  if (digits.length <= 10) return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
};

// Koreya mobil raqami (010, 011, 016-019) yoki Seul shahar raqami — formatlangan ko'rinishda.
export const isValidPhone = (value: string): boolean =>
  /^01[016789]-\d{3,4}-\d{4}$/.test(value) || /^02-\d{3,4}-\d{4}$/.test(value);

/** PROFIL FORMASI */

// UI chegaralari (backend'da uzunlik chegarasi yo'q — bular ma'lumot toza bo'lishi uchun).
export const NICK_MIN = 3;
export const NICK_MAX = 20;
export const ADDRESS_MAX = 120;
export const DESC_MAX = 300;

export interface ProfileFormValues {
  memberNick: string;
  memberPhone: string;
  memberAddress: string;
  memberDesc: string;
}

export type ProfileFormErrors = Partial<Record<keyof ProfileFormValues, string>>;

export const memberToProfileValues = (member: Pick<Member, keyof ProfileFormValues>): ProfileFormValues => ({
  memberNick: member.memberNick ?? "",
  memberPhone: formatPhone(member.memberPhone ?? ""),
  memberAddress: member.memberAddress ?? "",
  memberDesc: member.memberDesc ?? "",
});

export const validateProfileForm = (values: ProfileFormValues): ProfileFormErrors => {
  const errors: ProfileFormErrors = {};
  const nick = values.memberNick.trim();
  if (!nick) errors.memberNick = "Enter a nickname.";
  else if (/\s/.test(nick)) errors.memberNick = "Nickname can't contain spaces.";
  else if (nick.length < NICK_MIN || nick.length > NICK_MAX)
    errors.memberNick = `Use ${NICK_MIN}–${NICK_MAX} characters.`;

  const phone = values.memberPhone.trim();
  if (!phone) errors.memberPhone = "Enter a phone number.";
  else if (!isValidPhone(phone)) errors.memberPhone = "Use a Korean number like 010-1234-5678.";

  if (values.memberAddress.trim().length > ADDRESS_MAX)
    errors.memberAddress = `Keep the address under ${ADDRESS_MAX} characters.`;
  if (values.memberDesc.trim().length > DESC_MAX) errors.memberDesc = `Keep it under ${DESC_MAX} characters.`;
  return errors;
};

// Faqat o'zgargan maydonlar yuboriladi (bo'sh manzil / tavsif — tozalash uchun "" ketadi).
export const toProfilePayload = (values: ProfileFormValues, initial: ProfileFormValues): MemberUpdateInput => {
  const payload: MemberUpdateInput = {};
  (Object.keys(values) as (keyof ProfileFormValues)[]).forEach((field) => {
    const value = values[field].trim();
    if (value !== initial[field].trim()) payload[field] = value;
  });
  return payload;
};
