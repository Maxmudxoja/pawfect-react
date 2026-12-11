// Xizmat va groomer type'lari — backend src/libs/types/service.ts ga mos.
import {
  GroomerStatus,
  ServiceCategory,
  ServiceStatus,
} from "../enums/service_enum";
import { PetSize } from "../enums/pet_enum";

// Bitta pet o'lchami uchun narx (won) va davomiylik (daqiqa).
export interface SizeOption {
  price: number;
  durationMin: number;
}

export interface Service {
  _id: string;
  serviceStatus: ServiceStatus;
  serviceCategory: ServiceCategory;
  serviceName: string;
  serviceDesc?: string;
  serviceImage?: string;
  servicePricing: Record<PetSize, SizeOption>;
}

// GET /service/all query'si.
export interface ServiceInquiry {
  serviceCategory?: ServiceCategory;
}

export interface Groomer {
  _id: string;
  groomerStatus: GroomerStatus;
  groomerName: string;
  groomerImage?: string;
  groomerDesc?: string;
  workDays: number[]; // 0 = yakshanba ... 6 = shanba (KST)
  workStart: string; // "HH:mm"
  workEnd: string; // "HH:mm"
}
