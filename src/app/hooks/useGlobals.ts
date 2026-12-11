// GLOBAL CONTEXT: butun ilovaga kerak bo'lgan holat (login bo'lgan member, buyurtma va bildirishnomalarni qayta yuklash signali).
import { createContext, useContext } from "react";
import { Member } from "../../lib/types/member";

interface GlobalInterface {
  // Login bo'lgan member (null = login yo'q). Yagona manba — GET /member/detail.
  authMember: Member | null;
  setAuthMember: (member: Member | null) => void;
  // true = ilova ochilganda /member/detail tekshiruvi tugadi. Shu paytgacha sahifalar "login yo'q" deb qaror qilmaydi.
  authChecked: boolean;
  orderBuilder: Date;
  setOrderBuilder: (input: Date) => void;
  // Bildirishnoma o'qilgan deb belgilanganda yangilanadi: navbar qo'ng'iroqchasi va /notifications qayta yuklanadi.
  notificationBuilder: Date;
  setNotificationBuilder: (input: Date) => void;
}

export const GlobalContext = createContext<GlobalInterface | undefined>(
  undefined,
);

export const useGlobals = () => {
  const context = useContext(GlobalContext);
  if (context === undefined) throw new Error("useGlobals within Provider");
  return context;
};
