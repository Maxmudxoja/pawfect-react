// NOTIFICATION ICON: bildirishnoma turiga qarab ikonka (lib/notifications.ts notificationIcon). Bezak — matn yonida yozilgan.
import React from "react";
import VaccinesOutlined from "@mui/icons-material/VaccinesOutlined";
import EventOutlined from "@mui/icons-material/EventOutlined";
import EventBusyOutlined from "@mui/icons-material/EventBusyOutlined";
import NotificationsNone from "@mui/icons-material/NotificationsNone";
import { NotificationIconKey, notificationIcon } from "../../../lib/notifications";
import "../../../css/notifications.css";

const ICONS: Record<NotificationIconKey, typeof NotificationsNone> = {
  vaccine: VaccinesOutlined,
  booking: EventOutlined,
  missed: EventBusyOutlined,
  info: NotificationsNone,
};

export default function NotificationIcon({ type }: { type: string }) {
  const key = notificationIcon(type);
  const Icon = ICONS[key];
  return (
    <span className={`pf-notice-icon pf-notice-icon--${key}`} aria-hidden="true">
      <Icon fontSize="small" />
    </span>
  );
}
