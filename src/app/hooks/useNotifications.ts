// BILDIRISHNOMA HOOK'LARI:
// useUnreadCount — navbar belgisi uchun o'qilmaganlar soni (UNREAD_FETCH_LIMIT gacha). Sahifa (URL) o'zgarganda,
//   bildirishnoma o'qilganda (notificationBuilder) va har 60 soniyada yangilanadi — faqat brauzer tab'i ko'rinib turganda.
// useOpenNotification — bosilgan bildirishnomani o'qilgan qiladi va bog'langan sahifaga o'tadi.
import { useCallback, useEffect, useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import NotificationService from "../services/NotificationService";
import { useGlobals } from "./useGlobals";
import { Notification } from "../../lib/types/notification";
import { NOTIFICATION_POLL_MS, UNREAD_FETCH_LIMIT, notificationLink } from "../../lib/notifications";

const isPageVisible = () => typeof document === "undefined" || document.visibilityState === "visible";

export function useUnreadCount(): number {
  const { authMember, notificationBuilder } = useGlobals();
  const { pathname } = useLocation();
  const [count, setCount] = useState(0);
  const memberId = authMember?._id;

  useEffect(() => {
    if (!memberId) {
      setCount(0);
      return;
    }
    let cancelled = false;
    const load = () => {
      if (!isPageVisible()) return; // yashirin tab'da serverni bezovta qilmaymiz
      new NotificationService()
        .getMyNotifications({ isRead: false, page: 1, limit: UNREAD_FETCH_LIMIT })
        .then((list) => {
          if (!cancelled) setCount(list.length);
        })
        .catch(() => {
          // belgi muhim emas: xato bo'lsa eski son qoladi (401 bo'lsa api.ts authMember'ni o'zi tozalaydi)
        });
    };
    load();
    const timer = window.setInterval(load, NOTIFICATION_POLL_MS);
    // Tab'ga qaytilganda kutmasdan yangilaymiz.
    const onVisible = () => {
      if (isPageVisible()) load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [memberId, pathname, notificationBuilder]);

  return count;
}

export function useOpenNotification() {
  const history = useHistory();
  const { setNotificationBuilder } = useGlobals();

  return useCallback(
    async (notification: Notification) => {
      if (!notification.isRead) {
        try {
          await new NotificationService().markAsRead(notification._id);
        } catch (err) {
          console.log("Error, openNotification: ", err); // o'tishga xalaqit bermaydi
        }
        setNotificationBuilder(new Date());
      }
      const link = notificationLink(notification);
      if (link) history.push(link);
    },
    [history, setNotificationBuilder],
  );
}
