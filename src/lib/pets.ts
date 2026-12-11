// PET YORDAMCHILARI (sof funksiyalar, React'siz): yosh, vaksina holati (KST kunlari bo'yicha), forma validatsiyasi
// va backend'ga yuboriladigan ma'lumot. Qoidalar backend pet_controller / Pet.service / uploader bilan mos.
import { PetGender, PetSize, PetSpecies } from "./enums/pet_enum";
import { VACCINE_DUE_DAYS } from "./enums/notification_enum";
import { Pet, Vaccination } from "./types/pet";
import { KST_TIME_ZONE } from "./format";

/** RASM: backend uploader bilan bir xil — faqat jpeg/png/webp, 5 MB gacha. */
export const PET_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PET_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

export const validateImageFile = (file: Pick<File, "type" | "size">): string | null => {
  if (!PET_IMAGE_TYPES.includes(file.type)) return "Only JPEG, PNG or WebP images are allowed.";
  if (file.size > PET_IMAGE_MAX_BYTES) return "Image must be 5 MB or smaller.";
  return null;
};

/** KST SANA */

// Date -> Koreyadagi kalendar kuni "YYYY-MM-DD" (en-CA formati aynan shu ko'rinishda).
export const kstDateKey = (date: Date): string =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: KST_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

// "YYYY-MM-DD" -> o'sha kunning KST yarim tuni (backend'ga yuboriladigan qiymat).
export const kstMidnightIso = (dateKey: string): string => `${dateKey}T00:00:00+09:00`;

const keyToUtcDays = (key: string): number => {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86400000;
};

// Ikki kalendar kuni orasidagi kunlar (b - a).
export const daysBetweenKeys = (a: string, b: string): number => keyToUtcDays(b) - keyToUtcDays(a);

const isValidDateKey = (key: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(key) && !Number.isNaN(new Date(`${key}T00:00:00Z`).getTime()) &&
  new Date(`${key}T00:00:00Z`).toISOString().slice(0, 10) === key;

/** YOSH */

// Tug'ilgan sanadan yosh (KST kalendar bo'yicha): "Under 1 month", "5 mo", "1 yr", "2 yrs 3 mo".
// Sana yo'q, noto'g'ri yoki kelajakda bo'lsa null.
export const petAge = (birthIso: string | undefined, now: Date = new Date()): string | null => {
  if (!birthIso) return null;
  const birth = new Date(birthIso);
  if (Number.isNaN(birth.getTime())) return null;
  const [by, bm, bd] = kstDateKey(birth).split("-").map(Number);
  const [ny, nm, nd] = kstDateKey(now).split("-").map(Number);
  const months = (ny - by) * 12 + (nm - bm) - (nd < bd ? 1 : 0);
  if (months < 0) return null;
  if (months === 0) return "Under 1 month";
  if (months < 12) return `${months} mo`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return `${years} ${years === 1 ? "yr" : "yrs"}${rest ? ` ${rest} mo` : ""}`;
};

/** VAKSINALAR */

// Backend cron keyingi emlashga VACCINE_DUE_DAYS (7) kun qolganda eslatma yuboradi — "Due soon" chegarasi ham shu.
export const VACCINE_DUE_SOON_DAYS = VACCINE_DUE_DAYS;

export type VaccineStatusKind = "overdue" | "dueSoon" | "ok" | "none";
export interface VaccineStatus {
  kind: VaccineStatusKind;
  days?: number; // bugundan muddatgacha (manfiy = o'tib ketgan)
}

export const vaccineStatus = (nextDueAt: string | undefined, now: Date = new Date()): VaccineStatus => {
  if (!nextDueAt) return { kind: "none" };
  const due = new Date(nextDueAt);
  if (Number.isNaN(due.getTime())) return { kind: "none" };
  const days = daysBetweenKeys(kstDateKey(now), kstDateKey(due));
  if (days < 0) return { kind: "overdue", days };
  if (days <= VACCINE_DUE_SOON_DAYS) return { kind: "dueSoon", days };
  return { kind: "ok", days };
};

export const vaccineStatusLabel = (status: VaccineStatus): string => {
  switch (status.kind) {
    case "overdue":
      return "Overdue";
    case "dueSoon":
      if (status.days === 0) return "Due today";
      return `Due in ${status.days} ${status.days === 1 ? "day" : "days"}`;
    case "ok":
      return "Up to date";
    default:
      return "No next date";
  }
};

const vaccineKey = (name: string) => name.trim().toLowerCase();

// Har vaksina nomi bo'yicha eng so'nggi yozuv (eski yozuv yangilangan — uning muddati endi ahamiyatsiz).
export const currentVaccinations = (list: Vaccination[]): Vaccination[] => {
  const latest = new Map<string, Vaccination>();
  for (const v of list) {
    const key = vaccineKey(v.vaccineName);
    const prev = latest.get(key);
    if (!prev || new Date(v.vaccinatedAt).getTime() > new Date(prev.vaccinatedAt).getTime()) latest.set(key, v);
  }
  return Array.from(latest.values());
};

// Ro'yxat uchun: yangisi tepada; eski (yangilangan) yozuvlar `renewed` belgisi bilan.
export const vaccinationRows = (list: Vaccination[], now: Date = new Date()) => {
  const current = new Set(currentVaccinations(list));
  return [...list]
    .sort((a, b) => new Date(b.vaccinatedAt).getTime() - new Date(a.vaccinatedAt).getTime())
    .map((vaccination) => ({
      vaccination,
      renewed: !current.has(vaccination),
      status: vaccineStatus(vaccination.nextDueAt, now),
    }));
};

// Kartochka belgisi uchun eng yaqin muddat (faqat amaldagi yozuvlardan).
export const nextVaccineDue = (
  list: Vaccination[],
  now: Date = new Date(),
): { vaccination: Vaccination; status: VaccineStatus } | null => {
  const withDue = currentVaccinations(list).filter((v) => v.nextDueAt && !Number.isNaN(new Date(v.nextDueAt).getTime()));
  if (withDue.length === 0) return null;
  const nearest = withDue.reduce((a, b) =>
    new Date(a.nextDueAt as string).getTime() <= new Date(b.nextDueAt as string).getTime() ? a : b,
  );
  return { vaccination: nearest, status: vaccineStatus(nearest.nextDueAt, now) };
};

/** YORLIQLAR */

export const SPECIES_LABELS: Record<PetSpecies, string> = { [PetSpecies.DOG]: "Dog", [PetSpecies.CAT]: "Cat" };
export const SIZE_LABELS: Record<PetSize, string> = {
  [PetSize.SMALL]: "Small",
  [PetSize.MEDIUM]: "Medium",
  [PetSize.LARGE]: "Large",
};
// Backend pet_enum izohi: SMALL ~7kg gacha, MEDIUM ~7-15kg, LARGE 15kg dan ortiq.
export const SIZE_HINTS: Record<PetSize, string> = {
  [PetSize.SMALL]: "Up to ~7 kg",
  [PetSize.MEDIUM]: "~7–15 kg",
  [PetSize.LARGE]: "Over 15 kg",
};
export const GENDER_LABELS: Record<PetGender, string> = { [PetGender.MALE]: "Male", [PetGender.FEMALE]: "Female" };

export const formatPetWeight = (kg?: number): string | null =>
  typeof kg === "number" && kg > 0 ? `${Number(kg.toFixed(1))} kg` : null;

/** PET FORMASI */

export interface PetFormValues {
  petName: string;
  petSpecies: PetSpecies | "";
  petBreed: string;
  petSize: PetSize | "";
  petGender: PetGender | "";
  petNeutered: boolean;
  petBirthDate: string; // "YYYY-MM-DD" yoki ""
  petWeightKg: string; //  input matni
  petAllergies: string; // vergul bilan
}
export type PetFormErrors = Partial<Record<keyof PetFormValues, string>>;

export const EMPTY_PET_FORM: PetFormValues = {
  petName: "",
  petSpecies: "",
  petBreed: "",
  petSize: "",
  petGender: "",
  petNeutered: false,
  petBirthDate: "",
  petWeightKg: "",
  petAllergies: "",
};

// UI chegaralari (backend'da uzunlik chegarasi yo'q — bular faqat ma'lumot toza bo'lishi uchun).
export const PET_LIMITS = {
  nameMax: 30,
  breedMax: 50,
  weightMax: 120,
  allergyMax: 40,
  allergiesMax: 10,
  ageMaxYears: 40,
};

// "chicken, wheat , Chicken" -> ["chicken", "wheat"] (bo'shlar va takrorlar olib tashlanadi).
export const parseAllergies = (text: string): string[] => {
  const seen = new Set<string>();
  return text
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter((s) => {
      const key = s.toLowerCase();
      if (!s || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
};

export const validatePetForm = (values: PetFormValues, now: Date = new Date()): PetFormErrors => {
  const errors: PetFormErrors = {};
  const name = values.petName.trim();
  if (!name) errors.petName = "Please enter your pet's name.";
  else if (name.length > PET_LIMITS.nameMax) errors.petName = `Use ${PET_LIMITS.nameMax} characters or fewer.`;

  if (!values.petSpecies) errors.petSpecies = "Choose dog or cat.";
  if (!values.petSize) errors.petSize = "Choose a size.";

  if (values.petBreed.trim().length > PET_LIMITS.breedMax)
    errors.petBreed = `Use ${PET_LIMITS.breedMax} characters or fewer.`;

  if (values.petBirthDate) {
    const today = kstDateKey(now);
    if (!isValidDateKey(values.petBirthDate)) errors.petBirthDate = "Enter a valid date.";
    else if (daysBetweenKeys(today, values.petBirthDate) > 0) errors.petBirthDate = "Birth date can't be in the future.";
    else if (daysBetweenKeys(values.petBirthDate, today) > PET_LIMITS.ageMaxYears * 366)
      errors.petBirthDate = "Please check the year.";
  }

  const weightText = values.petWeightKg.trim();
  if (weightText) {
    const weight = Number(weightText);
    if (!Number.isFinite(weight) || weight <= 0) errors.petWeightKg = "Enter a weight above 0.";
    else if (weight > PET_LIMITS.weightMax) errors.petWeightKg = `Enter a weight up to ${PET_LIMITS.weightMax} kg.`;
  }

  const allergies = parseAllergies(values.petAllergies);
  if (allergies.length > PET_LIMITS.allergiesMax)
    errors.petAllergies = `List up to ${PET_LIMITS.allergiesMax} allergies.`;
  else if (allergies.some((a) => a.length > PET_LIMITS.allergyMax))
    errors.petAllergies = `Keep each allergy under ${PET_LIMITS.allergyMax} characters.`;

  return errors;
};

// Backend'ga yuboriladigan maydonlar (faqat whitelist'dagilari). Bo'sh qiymat null — tahrirlashda maydonni tozalaydi.
export interface PetPayload {
  petName: string;
  petSpecies?: PetSpecies; // faqat yaratishda (backend update whitelist'ida yo'q)
  petBreed: string;
  petSize: PetSize;
  petGender: PetGender | null; // null = "Not specified" (tahrirlashda jinsni tozalaydi; yaratishda yuborilmaydi)
  petNeutered: boolean;
  petBirthDate: string | null;
  petWeightKg: number | null;
  petAllergies: string[];
}

export const toPetPayload = (values: PetFormValues, mode: "create" | "edit"): PetPayload => ({
  petName: values.petName.trim(),
  ...(mode === "create" && values.petSpecies ? { petSpecies: values.petSpecies } : {}),
  petBreed: values.petBreed.trim(),
  petSize: values.petSize as PetSize,
  petGender: values.petGender || null,
  petNeutered: values.petNeutered,
  petBirthDate: values.petBirthDate ? kstMidnightIso(values.petBirthDate) : null,
  petWeightKg: values.petWeightKg.trim() ? Number(values.petWeightKg) : null,
  petAllergies: parseAllergies(values.petAllergies),
});

export const petToFormValues = (pet: Pet): PetFormValues => ({
  petName: pet.petName,
  petSpecies: pet.petSpecies,
  petBreed: pet.petBreed ?? "",
  petSize: pet.petSize,
  petGender: pet.petGender ?? "",
  petNeutered: Boolean(pet.petNeutered),
  petBirthDate: pet.petBirthDate ? kstDateKey(new Date(pet.petBirthDate)) : "",
  petWeightKg: typeof pet.petWeightKg === "number" ? String(pet.petWeightKg) : "",
  petAllergies: (pet.petAllergies ?? []).join(", "),
});

/** VAKSINA FORMASI: backend Pet.service.addVaccination tekshiruvlari bilan bir xil. */

export interface VaccinationFormValues {
  vaccineName: string;
  vaccinatedAt: string; // "YYYY-MM-DD"
  nextDueAt: string; //    "YYYY-MM-DD" yoki ""
}
export type VaccinationFormErrors = Partial<Record<keyof VaccinationFormValues, string>>;

export const VACCINE_NAME_MAX = 60;

export const validateVaccinationForm = (
  values: VaccinationFormValues,
  now: Date = new Date(),
): VaccinationFormErrors => {
  const errors: VaccinationFormErrors = {};
  const name = values.vaccineName.trim();
  if (!name) errors.vaccineName = "Please enter the vaccine name.";
  else if (name.length > VACCINE_NAME_MAX) errors.vaccineName = `Use ${VACCINE_NAME_MAX} characters or fewer.`;

  if (!values.vaccinatedAt) errors.vaccinatedAt = "Please enter the date it was given.";
  else if (!isValidDateKey(values.vaccinatedAt)) errors.vaccinatedAt = "Enter a valid date.";
  else if (daysBetweenKeys(kstDateKey(now), values.vaccinatedAt) > 0)
    errors.vaccinatedAt = "Vaccination date can't be in the future.";

  if (values.nextDueAt) {
    if (!isValidDateKey(values.nextDueAt)) errors.nextDueAt = "Enter a valid date.";
    else if (values.vaccinatedAt && isValidDateKey(values.vaccinatedAt) && values.nextDueAt <= values.vaccinatedAt)
      errors.nextDueAt = "Next due date must be after the vaccination date.";
  }
  return errors;
};
