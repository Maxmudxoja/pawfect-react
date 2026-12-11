// GLOBAL PROVIDER: login holatini serverdan aniqlaydi.
// accessToken httpOnly cookie — JS uni o'qiy olmaydi, shuning uchun "login bormi?" savoliga faqat server javob beradi:
// GET /member/detail -> 200 (member) yoki 401 (login yo'q). Member localStorage'da saqlanmaydi.
import React, { ReactNode, useEffect, useState } from "react";
import { Member } from "../../lib/types/member";
import { GlobalContext } from "../hooks/useGlobals";
import MemberService from "../services/MemberService";
import { isUnauthorized, setUnauthorizedHandler } from "../services/api";

// Burak davridagi eski kesh kaliti: brauzerda qolib ketgan bo'lsa tozalanadi.
const LEGACY_MEMBER_KEY = "memberData";

const ContextProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [authMember, setAuthMember] = useState<Member | null>(null);
  const [authChecked, setAuthChecked] = useState<boolean>(false);
  const [orderBuilder, setOrderBuilder] = useState<Date>(new Date());
  const [notificationBuilder, setNotificationBuilder] = useState<Date>(new Date());

  useEffect(() => {
    localStorage.removeItem(LEGACY_MEMBER_KEY);

    // Istalgan so'rov 401 qaytarsa (cookie muddati tugadi, user bloklandi) — UI ham "login yo'q" holatiga o'tadi.
    setUnauthorizedHandler(() => setAuthMember(null));

    let cancelled = false;
    new MemberService()
      .getMemberDetail()
      .then((member) => {
        if (!cancelled) setAuthMember(member);
      })
      .catch((err) => {
        // 401 = login yo'q (oddiy holat). Boshqa xato (server o'chiq) — ham login yo'q deb ko'rsatiladi.
        if (!cancelled && !isUnauthorized(err)) console.log("auth check failed", err);
        if (!cancelled) setAuthMember(null);
      })
      .finally(() => {
        if (!cancelled) setAuthChecked(true);
      });

    return () => {
      cancelled = true;
      setUnauthorizedHandler(null);
    };
  }, []);

  return (
    <GlobalContext.Provider
      value={{
        authMember,
        setAuthMember,
        authChecked,
        orderBuilder,
        setOrderBuilder,
        notificationBuilder,
        setNotificationBuilder,
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
};

export default ContextProvider;
