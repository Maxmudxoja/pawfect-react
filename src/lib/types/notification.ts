// Bildirishnoma type'lari — backend src/libs/types/notification.ts ga mos.
import { NotificationType } from "../enums/notification_enum";

// Turiga qarab: VACCINE_DUE — petName, vaccineName, nextDueAt;
// BOOKING_REMINDER / BOOKING_NO_SHOW — petName, startAt, groomerName, serviceName.
export interface NotificationData {
  petName?: string;
  vaccineName?: string;
  nextDueAt?: string;
  startAt?: string;
  groomerName?: string;
  serviceName?: string;
}

export interface Notification {
  _id: string;
  memberId: string;
  notificationType: NotificationType;
  notificationTitle: string; // zaxira inglizcha matn
  notificationMessage: string;
  notificationRefId: string; // petId yoki bookingId
  notificationData: NotificationData;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

// GET /notification/my query'si.
export interface NotificationInquiry {
  page: number;
  limit: number;
  isRead?: boolean;
}

// POST /notification/read body: bitta yoki hammasi.
export type NotificationReadInput = { notificationId: string } | { all: true };
