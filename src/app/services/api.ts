// Backend bilan aloqa uchun yagona axios instance. Hamma Service class'lari shundan foydalanadi.
// Auth faqat httpOnly "accessToken" cookie orqali: JS token'ni ko'rmaydi va saqlamaydi,
// brauzer uni har so'rovga o'zi qo'shadi — buning uchun withCredentials: true.
import axios, { AxiosError } from "axios";
import { serverApi } from "../../lib/config";

const api = axios.create({
  baseURL: serverApi,
  withCredentials: true,
});

// 401 kelganda chaqiriladigan funksiya (ContextProvider ro'yxatdan o'tkazadi: authMember = null qiladi).
let unauthorizedHandler: (() => void) | null = null;

export const setUnauthorizedHandler = (handler: (() => void) | null) => {
  unauthorizedHandler = handler;
};

export const isUnauthorized = (err: unknown): boolean =>
  axios.isAxiosError(err) && err.response?.status === 401;

// Login / signup da 401 — bu "noto'g'ri parol", sessiya tugashi emas, shuning uchun ular hisobga olinmaydi.
const AUTH_FORM_PATHS = ["/member/login", "/member/signup"];

api.interceptors.response.use(
  (response) => response,
  (err: AxiosError) => {
    const url = err.config?.url ?? "";
    const isAuthForm = AUTH_FORM_PATHS.some((path) => url.endsWith(path));
    if (err.response?.status === 401 && !isAuthForm) unauthorizedHandler?.();
    return Promise.reject(err);
  },
);

export default api;
