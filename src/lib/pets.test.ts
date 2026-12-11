// lib/pets.ts: yosh, vaksina holati (KST kunlari bo'yicha), pet va vaksina formasi validatsiyasi, rasm tekshiruvi.
import { PetGender, PetSize, PetSpecies } from "./enums/pet_enum";
import { Pet } from "./types/pet";
import {
  EMPTY_PET_FORM,
  PetFormValues,
  kstDateKey,
  nextVaccineDue,
  parseAllergies,
  petAge,
  petToFormValues,
  toPetPayload,
  validateImageFile,
  validatePetForm,
  validateVaccinationForm,
  vaccinationRows,
  vaccineStatus,
  vaccineStatusLabel,
} from "./pets";

// 2026-12-11 23:30 KST (= 14:30 UTC). UTC bo'yicha ham shu kun, lekin 15:30 UTC dan keyin KST'da ertasi kun.
const NOW = new Date("2026-12-11T14:30:00Z");
const kst = (key: string) => `${key}T00:00:00+09:00`;

describe("kstDateKey", () => {
  it("uses the Seoul calendar day", () => {
    expect(kstDateKey(new Date("2026-12-11T15:30:00Z"))).toBe("2026-12-12");
    expect(kstDateKey(new Date("2026-12-11T14:59:00Z"))).toBe("2026-12-11");
  });
});

describe("petAge", () => {
  it.each([
    [kst("2026-11-20"), "Under 1 month"],
    [kst("2026-07-11"), "5 mo"],
    [kst("2026-07-12"), "4 mo"], // to'liq oy hali to'lmagan
    [kst("2025-12-11"), "1 yr"],
    [kst("2024-09-01"), "2 yrs 3 mo"],
  ])("%s -> %s", (birth, expected) => {
    expect(petAge(birth, NOW)).toBe(expected);
  });

  it("counts birthdays in Korea time", () => {
    // Tug'ilgan kun: 2025-12-12 KST. NOW 2026-12-11 23:30 KST -> hali 11 oy; 30 daqiqadan keyin 1 yosh.
    expect(petAge(kst("2025-12-12"), NOW)).toBe("11 mo");
    expect(petAge(kst("2025-12-12"), new Date("2026-12-11T15:00:00Z"))).toBe("1 yr");
  });

  it("returns null for missing, invalid or future dates", () => {
    expect(petAge(undefined, NOW)).toBeNull();
    expect(petAge("not a date", NOW)).toBeNull();
    expect(petAge(kst("2027-01-01"), NOW)).toBeNull();
  });
});

describe("vaccineStatus", () => {
  it.each([
    [kst("2026-12-10"), "overdue", "Overdue"],
    [kst("2026-12-11"), "dueSoon", "Due today"],
    [kst("2026-12-12"), "dueSoon", "Due in 1 day"],
    [kst("2026-12-18"), "dueSoon", "Due in 7 days"],
    [kst("2026-12-19"), "ok", "Up to date"],
  ])("%s -> %s", (due, kind, label) => {
    const status = vaccineStatus(due, NOW);
    expect(status.kind).toBe(kind);
    expect(vaccineStatusLabel(status)).toBe(label);
  });

  it("compares Korean calendar days, not UTC", () => {
    // Muddat 2026-12-12 00:00 KST = 2026-12-11 15:00 UTC. 15:30 UTC da (KST 00:30, 12-dekabr) — "Due today", overdue emas.
    expect(vaccineStatus("2026-12-11T15:00:00Z", new Date("2026-12-11T15:30:00Z"))).toEqual({ kind: "dueSoon", days: 0 });
  });

  it("is 'none' without a next date", () => {
    expect(vaccineStatus(undefined, NOW).kind).toBe("none");
  });
});

describe("vaccination lists", () => {
  const list = [
    { _id: "a", vaccineName: "DHPPL", vaccinatedAt: kst("2025-11-01"), nextDueAt: kst("2026-11-01") },
    { _id: "b", vaccineName: "dhppl ", vaccinatedAt: kst("2026-11-05"), nextDueAt: kst("2027-11-05") },
    { _id: "c", vaccineName: "Rabies", vaccinatedAt: kst("2025-12-15"), nextDueAt: kst("2026-12-15") },
    { _id: "d", vaccineName: "Kennel cough", vaccinatedAt: kst("2026-06-01") },
  ];

  it("ignores renewed records when finding the next due date", () => {
    const next = nextVaccineDue(list, NOW);
    expect(next?.vaccination._id).toBe("c");
    expect(next?.status).toEqual({ kind: "dueSoon", days: 4 });
  });

  it("sorts newest first and marks renewed records", () => {
    const rows = vaccinationRows(list, NOW);
    expect(rows.map((r) => r.vaccination._id)).toEqual(["b", "d", "c", "a"]);
    expect(rows.find((r) => r.vaccination._id === "a")?.renewed).toBe(true);
    expect(rows.find((r) => r.vaccination._id === "b")?.renewed).toBe(false);
  });

  it("returns null when nothing has a next date", () => {
    expect(nextVaccineDue([list[3]], NOW)).toBeNull();
  });
});

describe("validateImageFile (same rules as the backend uploader)", () => {
  it("accepts jpeg, png and webp up to 5 MB", () => {
    expect(validateImageFile({ type: "image/jpeg", size: 1000 })).toBeNull();
    expect(validateImageFile({ type: "image/webp", size: 5 * 1024 * 1024 })).toBeNull();
  });

  it("rejects other types and larger files", () => {
    expect(validateImageFile({ type: "image/gif", size: 10 })).toMatch(/JPEG, PNG or WebP/);
    expect(validateImageFile({ type: "image/png", size: 5 * 1024 * 1024 + 1 })).toMatch(/5 MB/);
  });
});

describe("validatePetForm", () => {
  const valid: PetFormValues = {
    ...EMPTY_PET_FORM,
    petName: "Bori",
    petSpecies: PetSpecies.DOG,
    petSize: PetSize.SMALL,
  };

  it("accepts the required fields only", () => {
    expect(validatePetForm(valid, NOW)).toEqual({});
  });

  it("requires name, species and size", () => {
    expect(Object.keys(validatePetForm({ ...EMPTY_PET_FORM, petName: "   " }, NOW)).sort()).toEqual([
      "petName",
      "petSize",
      "petSpecies",
    ]);
  });

  it("checks lengths", () => {
    const errors = validatePetForm({ ...valid, petName: "a".repeat(31), petBreed: "b".repeat(51) }, NOW);
    expect(errors.petName).toBeDefined();
    expect(errors.petBreed).toBeDefined();
  });

  it("rejects future or impossible birth dates (KST today is allowed)", () => {
    expect(validatePetForm({ ...valid, petBirthDate: "2026-12-11" }, NOW).petBirthDate).toBeUndefined();
    expect(validatePetForm({ ...valid, petBirthDate: "2026-12-12" }, NOW).petBirthDate).toMatch(/future/);
    expect(validatePetForm({ ...valid, petBirthDate: "2026-02-30" }, NOW).petBirthDate).toMatch(/valid/);
    expect(validatePetForm({ ...valid, petBirthDate: "1950-01-01" }, NOW).petBirthDate).toMatch(/year/);
  });

  it("validates weight", () => {
    expect(validatePetForm({ ...valid, petWeightKg: "4.2" }, NOW).petWeightKg).toBeUndefined();
    expect(validatePetForm({ ...valid, petWeightKg: "0" }, NOW).petWeightKg).toBeDefined();
    expect(validatePetForm({ ...valid, petWeightKg: "abc" }, NOW).petWeightKg).toBeDefined();
    expect(validatePetForm({ ...valid, petWeightKg: "121" }, NOW).petWeightKg).toBeDefined();
  });

  it("limits allergies", () => {
    const many = Array.from({ length: 11 }, (_, i) => `a${i}`).join(", ");
    expect(validatePetForm({ ...valid, petAllergies: many }, NOW).petAllergies).toBeDefined();
  });
});

describe("pet payload", () => {
  it("parses allergies: trims, drops blanks and duplicates", () => {
    expect(parseAllergies(" chicken, wheat,, Chicken\nbeef ")).toEqual(["chicken", "wheat", "beef"]);
  });

  it("sends only whitelisted fields; species only on create", () => {
    const values: PetFormValues = {
      petName: " Nabi ",
      petSpecies: PetSpecies.CAT,
      petBreed: "Korean shorthair",
      petSize: PetSize.SMALL,
      petGender: "",
      petNeutered: true,
      petBirthDate: "2024-03-01",
      petWeightKg: "4.5",
      petAllergies: "",
    };
    expect(toPetPayload(values, "create")).toEqual({
      petName: "Nabi",
      petSpecies: "CAT",
      petBreed: "Korean shorthair",
      petSize: "SMALL",
      petGender: null,
      petNeutered: true,
      petBirthDate: "2024-03-01T00:00:00+09:00",
      petWeightKg: 4.5,
      petAllergies: [],
    });
    expect(toPetPayload(values, "edit")).not.toHaveProperty("petSpecies");
    // "Not specified" -> null: tahrirlashda backend jinsni tozalaydi.
    expect(toPetPayload(values, "edit").petGender).toBeNull();
  });

  it("round-trips a pet into form values (birth date in KST)", () => {
    const pet = {
      petName: "Bori",
      petSpecies: PetSpecies.DOG,
      petSize: PetSize.MEDIUM,
      petGender: PetGender.MALE,
      petNeutered: false,
      petBirthDate: "2023-05-04T15:00:00.000Z", // = 2023-05-05 00:00 KST
      petWeightKg: 9,
      petAllergies: ["chicken"],
    } as Pet;
    expect(petToFormValues(pet)).toMatchObject({
      petBirthDate: "2023-05-05",
      petWeightKg: "9",
      petAllergies: "chicken",
      petGender: "MALE",
    });
  });
});

describe("validateVaccinationForm (same checks as the backend)", () => {
  it("requires a name and a past or today date", () => {
    expect(validateVaccinationForm({ vaccineName: "", vaccinatedAt: "", nextDueAt: "" }, NOW)).toEqual({
      vaccineName: expect.any(String),
      vaccinatedAt: expect.any(String),
    });
    expect(validateVaccinationForm({ vaccineName: "DHPPL", vaccinatedAt: "2026-12-11", nextDueAt: "" }, NOW)).toEqual({});
    expect(
      validateVaccinationForm({ vaccineName: "DHPPL", vaccinatedAt: "2026-12-12", nextDueAt: "" }, NOW).vaccinatedAt,
    ).toMatch(/future/);
  });

  it("requires the next due date to be after the vaccination date", () => {
    expect(
      validateVaccinationForm({ vaccineName: "Rabies", vaccinatedAt: "2026-12-01", nextDueAt: "2026-12-01" }, NOW).nextDueAt,
    ).toMatch(/after/);
    expect(
      validateVaccinationForm({ vaccineName: "Rabies", vaccinatedAt: "2026-12-01", nextDueAt: "2027-12-01" }, NOW),
    ).toEqual({});
  });
});
