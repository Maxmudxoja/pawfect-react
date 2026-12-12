// FEEDBACK: toast xabarlari va tasdiqlash oynasi uchun kichik "store" (sweetalert2 o'rniga).
// Istalgan joydan (komponent, handler) chaqiriladi: toast.success("Saved"), toast.error(err), await confirmAction({...}).
// Ko'rsatish ishini app/components/feedback dagi <FeedbackHost /> bajaradi (MUI Snackbar + Dialog).
import axios from "axios";
import { Messages } from "./config";

export type ToastSeverity = "success" | "error" | "info";

export interface ToastMessage {
  id: number;
  severity: ToastSeverity;
  message: string;
}

export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmText?: string; // default "Confirm"
  cancelText?: string; //  default "Cancel"
}

export interface ConfirmRequest extends ConfirmOptions {
  resolve: (confirmed: boolean) => void;
}

type ToastListener = (toast: ToastMessage) => void;
type ConfirmListener = (request: ConfirmRequest) => void;

let toastListener: ToastListener | null = null;
let confirmListener: ConfirmListener | null = null;
let nextId = 1;

// FeedbackHost mount bo'lganda o'zini ro'yxatdan o'tkazadi.
export const subscribeFeedback = (
  onToast: ToastListener,
  onConfirm: ConfirmListener,
) => {
  toastListener = onToast;
  confirmListener = onConfirm;
  return () => {
    toastListener = null;
    confirmListener = null;
  };
};

// Xatodan foydalanuvchiga ko'rsatiladigan matn: backend { code, message } -> message,
// server javob bermasa -> tarmoq xabari, oddiy Error -> uning matni.
export const getErrorMessage = (err: unknown): string => {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: unknown } | undefined;
    if (typeof data?.message === "string" && data.message) return data.message;
    if (!err.response) return Messages.networkError;
    return Messages.error1;
  }
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === "string" && err) return err;
  return Messages.error1;
};

const show = (severity: ToastSeverity, message: string) => {
  toastListener?.({ id: nextId++, severity, message });
};

export const toast = {
  success: (message: string) => show("success", message),
  info: (message: string) => show("info", message),
  error: (err: unknown) => show("error", getErrorMessage(err)),
};

// Tasdiqlash oynasi: foydalanuvchi "Confirm" bossa true, yopsa yoki "Cancel" bossa false.
export const confirmAction = (options: ConfirmOptions): Promise<boolean> =>
  new Promise((resolve) => {
    if (!confirmListener) return resolve(false);
    confirmListener({ ...options, resolve });
  });
