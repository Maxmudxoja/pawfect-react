// NOTIFICATION SERVICE: /notification/* endpoint'lari (login shart — cookie api.ts orqali boradi).
import api from "./api";
import { Notification, NotificationInquiry } from "../../lib/types/notification";

class NotificationService {
  // GET /notification/my — mening bildirishnomalarim (yangisi tepada). isRead: false — faqat o'qilmaganlar.
  public async getMyNotifications(input: NotificationInquiry): Promise<Notification[]> {
    try {
      const result = await api.get<Notification[]>("/notification/my", { params: input });
      return result.data;
    } catch (err) {
      console.log("Error, getMyNotifications: ", err);
      throw err;
    }
  }

  // GET /notification/unread-count — o'qilmaganlar soni ({ count }); faqat o'zimnikilar sanaladi.
  public async getUnreadCount(): Promise<number> {
    try {
      const result = await api.get<{ count: number }>("/notification/unread-count");
      return result.data.count;
    } catch (err) {
      console.log("Error, getUnreadCount: ", err);
      throw err;
    }
  }

  // POST /notification/read — bittasini o'qilgan qiladi (boshqaning bildirishnomasi -> 404).
  public async markAsRead(notificationId: string): Promise<Notification> {
    try {
      const result = await api.post<Notification>("/notification/read", { notificationId });
      return result.data;
    } catch (err) {
      console.log("Error, markAsRead: ", err);
      throw err;
    }
  }

  // POST /notification/read-all — barcha o'qilmaganlarni o'qilgan qiladi, { modifiedCount } qaytaradi.
  public async markAllAsRead(): Promise<number> {
    try {
      const result = await api.post<{ modifiedCount: number }>("/notification/read-all");
      return result.data.modifiedCount;
    } catch (err) {
      console.log("Error, markAllAsRead: ", err);
      throw err;
    }
  }
}

export default NotificationService;
