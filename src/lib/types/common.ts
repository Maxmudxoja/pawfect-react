// T: istalgan kalit va qiymatga ega universal object turi.
export interface T {
  [key: string]: any;
}

// Backend xato javobi: { code, message } (backend src/libs/Errors.ts).
export interface ApiError {
  code: number;
  message: string;
}

// Eslatma: backend'dagi ObjectId bu yerda string, Date esa JSON orqali ISO satr (string) bo'lib keladi.

// Ekran bo'limining yuklanish holati: skeleton / ma'lumot / xato.
export type LoadStatus = "loading" | "ready" | "error";
