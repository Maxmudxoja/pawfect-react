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

// POST /pet/create (multipart). ownerId yuborilmaydi — server login bo'lgan userdan oladi.
export interface PetInput {
  petName: string;
  petSpecies: PetSpecies;
  petBreed?: string;
  petSize: PetSize;
  petGender?: PetGender;
  petNeutered?: boolean;
  petBirthDate?: string; // "YYYY-MM-DD"
  petWeightKg?: number;
  petAllergies?: string[];
  petImage?: File;
}

// POST /pet/update (multipart). petCareNotes, petVaccinations bu yerda yo'q.
export interface PetUpdateInput {
  _id: string;
  petName?: string;
  petBreed?: string;
  petSize?: PetSize;
  petGender?: PetGender;
  petNeutered?: boolean;
  petBirthDate?: string;
  petWeightKg?: number;
  petAllergies?: string[];
  petImage?: File;
}

// POST /pet/vaccination/add body.
export interface VaccinationInput {
  petId: string;
  vaccineName: string;
  vaccinatedAt: string; // "YYYY-MM-DD", kelajakda bo'lmasin
  nextDueAt?: string; // vaccinatedAt dan keyin
}
