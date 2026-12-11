// PROFILE FORM: avatar (yuklash + preview, JPEG/PNG/WebP, 5 MB), nick, telefon (010-1234-5678), manzil, tavsif.
// Faqat backend ruxsat bergan maydonlar va faqat o'zgarganlari yuboriladi (lib/profile.ts). Saqlangach authMember yangilanadi.
import React, { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Avatar, Button, TextField } from "@mui/material";
import PhotoCameraOutlined from "@mui/icons-material/PhotoCameraOutlined";
import MemberService from "../../services/MemberService";
import { useGlobals } from "../../hooks/useGlobals";
import { Member } from "../../../lib/types/member";
import { serverApi } from "../../../lib/config";
import { getErrorMessage, toast } from "../../../lib/feedback";
import { PET_IMAGE_TYPES, validateImageFile } from "../../../lib/pets";
import {
  ADDRESS_MAX,
  DESC_MAX,
  ProfileFormErrors,
  ProfileFormValues,
  formatPhone,
  memberToProfileValues,
  toProfilePayload,
  validateProfileForm,
} from "../../../lib/profile";

export default function ProfileForm({ member }: { member: Member }) {
  const { setAuthMember } = useGlobals();
  const initial = useMemo(() => memberToProfileValues(member), [member]);
  const [values, setValues] = useState<ProfileFormValues>(initial);
  const [errors, setErrors] = useState<ProfileFormErrors>({});
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Saqlangandan keyin (member yangilanganda) forma yangi qiymatlardan boshlanadi.
  useEffect(() => setValues(initial), [initial]);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const payload = toProfilePayload(values, initial);
  const dirty = Object.keys(payload).length > 0 || Boolean(file);
  const avatarSrc = preview ?? (member.memberImage ? `${serverApi}/${member.memberImage}` : undefined);

  /** HANDLERS */
  const update = (field: keyof ProfileFormValues, value: string) => {
    const next = { ...values, [field]: field === "memberPhone" ? formatPhone(value) : value };
    setValues(next);
    // Xato ko'rsatilgan maydon tuzatilishi bilan xato yo'qoladi.
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: validateProfileForm(next)[field] }));
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    e.target.value = ""; // bir xil faylni qayta tanlash ham ishlasin
    if (!picked) return;
    const problem = validateImageFile(picked);
    setFileError(problem ?? "");
    if (!problem) setFile(picked);
  };

  const handleReset = () => {
    setValues(initial);
    setErrors({});
    setFile(null);
    setFileError("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validateProfileForm(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (!dirty) return;

    setSaving(true);
    try {
      const updated = await new MemberService().updateMember({ ...payload, ...(file ? { memberImage: file } : {}) });
      setAuthMember(updated);
      setFile(null);
      toast.success("Profile saved");
    } catch (err) {
      console.log("Error, saveProfile: ", err);
      // 400 USED_NICK_PHONE: nick yoki telefon band — server xabari ko'rsatiladi.
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const field = (name: keyof ProfileFormValues) => ({
    id: `profile-${name}`,
    value: values[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => update(name, e.target.value),
    error: Boolean(errors[name]),
    fullWidth: true,
  });

  return (
    <form className="pf-card pf-profile-form" onSubmit={handleSubmit} noValidate aria-labelledby="profile-form-title">
      <h2 id="profile-form-title" className="pf-profile-card-title">
        Profile details
      </h2>

      <div className="pf-profile-photo">
        <Avatar src={avatarSrc} alt="" className="pf-profile-avatar">
          {values.memberNick.charAt(0).toUpperCase() || "?"}
        </Avatar>
        <div>
          <input
            ref={fileInputRef}
            id="profile-photo-input"
            type="file"
            accept={PET_IMAGE_TYPES.join(",")}
            className="pf-sr-only"
            onChange={handleFile}
            aria-describedby="profile-photo-help"
          />
          <div className="pf-profile-photo-actions">
            <Button variant="outlined" startIcon={<PhotoCameraOutlined />} onClick={() => fileInputRef.current?.click()}>
              {avatarSrc ? "Change photo" : "Add photo"}
            </Button>
            {file && (
              <Button color="inherit" onClick={() => setFile(null)}>
                Undo
              </Button>
            )}
          </div>
          <p id="profile-photo-help" className={`pf-field-help${fileError ? " is-error" : ""}`} role={fileError ? "alert" : undefined}>
            {fileError || (file ? `New photo: ${file.name} — saved when you press Save.` : "JPEG, PNG or WebP, up to 5 MB.")}
          </p>
        </div>
      </div>

      <div className="pf-form-grid">
        <TextField
          {...field("memberNick")}
          label="Nickname"
          required
          autoComplete="username"
          helperText={errors.memberNick || "Used to log in. 3–20 characters, no spaces."}
        />
        <TextField
          {...field("memberPhone")}
          label="Phone"
          required
          autoComplete="tel"
          inputMode="tel"
          placeholder="010-1234-5678"
          helperText={errors.memberPhone || "Korean number, e.g. 010-1234-5678."}
        />
        <TextField
          {...field("memberAddress")}
          label="Address"
          autoComplete="street-address"
          className="pf-form-wide"
          helperText={errors.memberAddress || "Used for shop deliveries."}
          inputProps={{ maxLength: ADDRESS_MAX + 20 }}
        />
        <TextField
          {...field("memberDesc")}
          label="About you"
          multiline
          minRows={3}
          className="pf-form-wide"
          helperText={errors.memberDesc || `${values.memberDesc.trim().length}/${DESC_MAX}`}
          inputProps={{ maxLength: DESC_MAX + 50 }}
        />
      </div>

      <div className="pf-form-actions">
        <Button color="inherit" onClick={handleReset} disabled={!dirty || saving}>
          Reset
        </Button>
        <Button type="submit" variant="contained" disabled={!dirty || saving}>
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
