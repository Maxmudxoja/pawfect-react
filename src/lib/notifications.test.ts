// lib/notifications.ts: nisbiy vaqt (KST), "9+" belgisi, turi -> ikonka / havola / matn, URL query.
import { NotificationType } from "./enums/notification_enum";
import {
  buildNotificationsQuery,
  notificationIcon,
  notificationLink,
  notificationText,
  parseNotificationsQuery,
  relativeTime,
  unreadBadge,
} from "./notifications";

describe("relativeTime", () => {
  const now = new Date("2026-12-11T12:00:00Z");
  const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();

  it("shows minutes, hours and days", () => {
    expect(relativeTime(ago(20 * 1000), now)).toBe("just now");
    expect(relativeTime(ago(5 * 60 * 1000), now)).toBe("5 min ago");
    expect(relativeTime(ago(2 * 3600 * 1000 + 59 * 60 * 1000), now)).toBe("2 h ago");
    expect(relativeTime(ago(3 * 86400 * 1000), now)).toBe("3 d ago");
  });

  it("treats a slightly future time as just now", () => {
    expect(relativeTime(new Date(now.getTime() + 30 * 1000).toISOString(), now)).toBe("just now");
  });

  it("falls back to a KST date after a week", () => {
    // UTC'da 3-dekabr 20:00, KST'da esa 4-dekabr
    expect(relativeTime("2026-12-03T20:00:00Z", now)).toBe("Dec 4");
    expect(relativeTime("2025-11-30T03:00:00Z", now)).toBe("Nov 30, 2025");
  });
});

describe("unread badge", () => {
  it("caps at 9+", () => {
    expect(unreadBadge(0)).toBeNull();
    expect(unreadBadge(1)).toBe("1");
    expect(unreadBadge(9)).toBe("9");
    expect(unreadBadge(10)).toBe("9+");
  });
});

describe("notification type", () => {
  const base = { notificationRefId: "pet123" };

  it("maps type to icon", () => {
    expect(notificationIcon(NotificationType.VACCINE_DUE)).toBe("vaccine");
    expect(notificationIcon(NotificationType.BOOKING_REMINDER)).toBe("booking");
    expect(notificationIcon(NotificationType.BOOKING_NO_SHOW)).toBe("missed");
    expect(notificationIcon("SOMETHING_NEW")).toBe("info");
  });

  it("maps type to a link", () => {
    expect(notificationLink({ ...base, notificationType: NotificationType.VACCINE_DUE })).toBe("/pets/pet123");
    expect(notificationLink({ ...base, notificationType: NotificationType.BOOKING_REMINDER })).toBe("/bookings");
    expect(notificationLink({ ...base, notificationType: NotificationType.BOOKING_NO_SHOW })).toBe("/bookings?tab=past");
    expect(notificationLink({ ...base, notificationType: "OTHER" as NotificationType })).toBeNull();
  });

  it("builds text from data in KST, else uses the server text", () => {
    const reminder = notificationText({
      notificationType: NotificationType.BOOKING_REMINDER,
      notificationTitle: "Grooming appointment tomorrow",
      notificationMessage: "fallback",
      notificationData: {
        petName: "Mochi",
        serviceName: "전체 미용 (Full grooming)",
        groomerName: "Hyun",
        startAt: "2026-12-12T01:00:00.000Z",
      },
    });
    expect(reminder).toEqual({ title: "Grooming tomorrow", body: "Mochi's Full grooming with Hyun is tomorrow at 10:00 KST." });

    const vaccine = notificationText({
      notificationType: NotificationType.VACCINE_DUE,
      notificationTitle: "Vaccination due soon",
      notificationMessage: "fallback",
      notificationData: { petName: "Dubu", vaccineName: "Rabies", nextDueAt: "2026-12-15T15:00:00.000Z" },
    });
    expect(vaccine.body).toBe("Dubu's Rabies vaccination is due on Dec 16, 2026.");

    expect(
      notificationText({
        notificationType: NotificationType.BOOKING_NO_SHOW,
        notificationTitle: "Missed grooming appointment",
        notificationMessage: "Server text",
        notificationData: {},
      }),
    ).toEqual({ title: "Missed grooming appointment", body: "Server text" });
  });
});

describe("notifications query", () => {
  it("round-trips tab and page", () => {
    expect(parseNotificationsQuery("")).toEqual({ tab: "all", page: 1 });
    expect(parseNotificationsQuery("?tab=unread&page=2")).toEqual({ tab: "unread", page: 2 });
    expect(parseNotificationsQuery("?tab=x&page=abc")).toEqual({ tab: "all", page: 1 });
    expect(buildNotificationsQuery({ tab: "all", page: 1 })).toBe("");
    expect(buildNotificationsQuery({ tab: "unread", page: 3 })).toBe("?tab=unread&page=3");
  });
});
