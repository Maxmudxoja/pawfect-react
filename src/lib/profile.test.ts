// lib/profile.ts: telefon formatlash (yozish davomida ham), profil validatsiyasi va faqat o'zgargan maydonlar.
import {
  ProfileFormValues,
  formatPhone,
  isValidPhone,
  memberToProfileValues,
  toProfilePayload,
  validateProfileForm,
} from "./profile";

describe("formatPhone", () => {
  it("formats Korean mobile numbers", () => {
    expect(formatPhone("01012345678")).toBe("010-1234-5678");
    expect(formatPhone("010 1234 5678")).toBe("010-1234-5678");
    expect(formatPhone("0101234567")).toBe("010-123-4567");
    expect(formatPhone("010-1234-56789")).toBe("010-1234-5678"); // ortiqcha raqam kesiladi
  });

  it("formats while typing", () => {
    expect(formatPhone("010")).toBe("010");
    expect(formatPhone("0101")).toBe("010-1");
    expect(formatPhone("0101234")).toBe("010-1234");
    expect(formatPhone("01012345")).toBe("010-123-45");
    expect(formatPhone("")).toBe("");
  });

  it("formats Seoul landlines", () => {
    expect(formatPhone("021234567")).toBe("02-123-4567");
    expect(formatPhone("0212345678")).toBe("02-1234-5678");
  });

  it("validates the formatted number", () => {
    expect(isValidPhone("010-1234-5678")).toBe(true);
    expect(isValidPhone("02-123-4567")).toBe(true);
    expect(isValidPhone("010-1234")).toBe(false);
    expect(isValidPhone("01012345678")).toBe(false);
    expect(isValidPhone("012-1234-5678")).toBe(false);
  });
});

describe("profile form", () => {
  const valid: ProfileFormValues = {
    memberNick: "mochi_mom",
    memberPhone: "010-1234-5678",
    memberAddress: "Mapo-gu, Seoul",
    memberDesc: "",
  };

  it("accepts a valid profile", () => {
    expect(validateProfileForm(valid)).toEqual({});
  });

  it("checks nickname, phone and lengths", () => {
    const errors = validateProfileForm({
      memberNick: "mo",
      memberPhone: "12345",
      memberAddress: "a".repeat(121),
      memberDesc: "b".repeat(301),
    });
    expect(Object.keys(errors).sort()).toEqual(["memberAddress", "memberDesc", "memberNick", "memberPhone"]);
    expect(validateProfileForm({ ...valid, memberNick: "mochi mom" }).memberNick).toMatch(/spaces/);
    expect(validateProfileForm({ ...valid, memberPhone: " " }).memberPhone).toBe("Enter a phone number.");
  });

  it("formats the stored phone and sends only changed fields", () => {
    const initial = memberToProfileValues({
      memberNick: "mochi_mom",
      memberPhone: "01012345678",
      memberAddress: undefined,
      memberDesc: "Hi",
    });
    expect(initial).toEqual({ memberNick: "mochi_mom", memberPhone: "010-1234-5678", memberAddress: "", memberDesc: "Hi" });
    expect(toProfilePayload(initial, initial)).toEqual({});
    expect(toProfilePayload({ ...initial, memberAddress: " Seoul ", memberDesc: "" }, initial)).toEqual({
      memberAddress: "Seoul",
      memberDesc: "",
    });
  });
});
