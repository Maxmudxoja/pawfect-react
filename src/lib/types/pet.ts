// Pet type'lari — backend src/libs/types/pet.ts ga mos.
import { PetGender, PetSize, PetSpecies, PetStatus } from "../enums/pet_enum";

export interface Vaccination {
  _id?: string;
  vaccineName: string;
  vaccinatedAt: string;
  nextDueAt?: string;
}

export interface Pet {
  _id: string;
  ownerId: string;
  petStatus: PetStatus;
  petName: string;
  petSpecies: PetSpecies;
  petBreed?: string;
  petSize: PetSize;
  petGender?: PetGender;
  petNeutered: boolean;
  petBirthDate?: string;
  petWeightKg?: number;
  petImage?: string;
  petAllergies: string[];
  petVaccinations: Vaccination[];
  petCareNotes: string; // faqat salon yozadi, egasi faqat o'qiydi
  createdAt: string;
  updatedAt: string;
}

// POST /pet/create va /pet/update maydonlari: lib/pets.ts dagi PetPayload (backend whitelist'i bilan bir xil).
// petCareNotes va petVaccinations u yerda yo'q — notes'ni faqat salon yozadi, vaksina alohida endpoint orqali qo'shiladi.

// POST /pet/vaccination/add body.
export interface VaccinationInput {
  petId: string;
  vaccineName: string;
  vaccinatedAt: string; // ISO (KST yarim tuni), kelajakda bo'lmasin
  nextDueAt?: string; //   ISO, vaccinatedAt dan keyin
}
