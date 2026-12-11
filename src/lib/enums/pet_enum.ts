// Pet enum'lari — backend src/libs/enums/pet_enum.ts bilan bir xil.

export enum PetSpecies {
  DOG = "DOG",
  CAT = "CAT",
}

// Grooming narxi va davomiyligi shunga qarab hisoblanadi. SMALL ~7kg gacha, MEDIUM ~7-15kg, LARGE 15kg dan ortiq.
export enum PetSize {
  SMALL = "SMALL",
  MEDIUM = "MEDIUM",
  LARGE = "LARGE",
}

export enum PetGender {
  MALE = "MALE",
  FEMALE = "FEMALE",
}

// DELETE = egasi o'chirgan (soft delete, bron tarixi uchun bazada qoladi).
export enum PetStatus {
  ACTIVE = "ACTIVE",
  DELETE = "DELETE",
}
