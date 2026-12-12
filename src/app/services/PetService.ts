// PET SERVICE: /pet/* endpoint'lari (login shart — cookie api.ts orqali boradi).
// Faqat backend whitelist'idagi maydonlar yuboriladi (lib/pets.ts PetPayload); petCareNotes / petVaccinations yuborilmaydi.
import api from "./api";
import { Pet, VaccinationInput } from "../../lib/types/pet";
import { PetPayload } from "../../lib/pets";

// multipart uchun: null/bo'sh qiymatlar yuborilmaydi (yaratishda kerak emas), massiv elementlari bir xil nom bilan.
const toFormData = (payload: Partial<PetPayload>, image?: File | null): FormData => {
  const form = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value === null || value === undefined || value === "") return;
    if (Array.isArray(value)) value.forEach((item) => form.append(key, item));
    else form.append(key, String(value));
  });
  if (image) form.append("petImage", image);
  return form;
};

class PetService {
  // GET /pet/my — mening ACTIVE pet'larim (yangisi oldin).
  public async getMyPets(): Promise<Pet[]> {
    try {
      const result = await api.get<Pet[]>("/pet/my");
      return result.data;
    } catch (err) {
      console.log("Error, getMyPets: ", err);
      throw err;
    }
  }

  // GET /pet/:id — boshqaniki, o'chirilgan yoki noto'g'ri id bo'lsa 404.
  public async getPet(petId: string): Promise<Pet> {
    try {
      const result = await api.get<Pet>(`/pet/${encodeURIComponent(petId)}`);
      return result.data;
    } catch (err) {
      console.log("Error, getPet: ", err);
      throw err;
    }
  }

  // POST /pet/create (multipart, rasm maydoni "petImage") -> 201.
  public async createPet(payload: PetPayload, image?: File | null): Promise<Pet> {
    try {
      const result = await api.post<Pet>("/pet/create", toFormData(payload, image));
      return result.data;
    } catch (err) {
      console.log("Error, createPet: ", err);
      throw err;
    }
  }

  // POST /pet/update. Maydonlar JSON bilan ketadi: shunda bo'shatilgan qiymatlar (null, []) ham saqlanadi
  // (multipart'da bo'sh massivni yuborib bo'lmaydi). Yangi rasm bo'lsa — keyin alohida multipart so'rov.
  public async updatePet(petId: string, payload: PetPayload, image?: File | null): Promise<Pet> {
    try {
      const { petSpecies, ...fields } = payload; // tur o'zgarmaydi (backend update whitelist'ida yo'q)
      let result = await api.post<Pet>("/pet/update", { _id: petId, ...fields });
      if (image) {
        const form = new FormData();
        form.append("_id", petId);
        form.append("petImage", image);
        result = await api.post<Pet>("/pet/update", form);
      }
      return result.data;
    } catch (err) {
      console.log("Error, updatePet: ", err);
      throw err;
    }
  }

  // POST /pet/delete — soft delete (petStatus = DELETE), bron tarixi saqlanadi.
  public async removePet(petId: string): Promise<Pet> {
    try {
      const result = await api.post<Pet>("/pet/delete", { petId });
      return result.data;
    } catch (err) {
      console.log("Error, removePet: ", err);
      throw err;
    }
  }

  // POST /pet/vaccination/add -> 201, yangilangan pet.
  public async addVaccination(input: VaccinationInput): Promise<Pet> {
    try {
      const result = await api.post<Pet>("/pet/vaccination/add", input);
      return result.data;
    } catch (err) {
      console.log("Error, addVaccination: ", err);
      throw err;
    }
  }
}

export default PetService;
