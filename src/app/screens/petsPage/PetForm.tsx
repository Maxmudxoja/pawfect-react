// PET FORMASI: /pets/new (qo'shish) va /pets/:petId/edit (tahrirlash).
// Faqat backend whitelist'idagi maydonlar (lib/pets.ts). Tur (Dog/Cat) faqat qo'shishda tanlanadi — backend uni keyin o'zgartirmaydi.
// Rasm: jpeg/png/webp, 5 MB gacha (backend uploader bilan bir xil), saqlashdan oldin preview.
// Xatolar maydon ostida (birinchi xatoli maydonga fokus), server xatosi — toast.
import React, { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import {
  Button,
  Checkbox,
  Container,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  InputAdornment,
  MenuItem,
  Radio,
  RadioGroup,
  Skeleton,
  TextField,
} from "@mui/material";
import PhotoCameraOutlined from "@mui/icons-material/PhotoCameraOutlined";
import { Link, useHistory, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { createSelector } from "reselect";
import PetPhoto from "./PetPhoto";
import PetService from "../../services/PetService";
import { setChosenPet } from "./slice";
import { retrieveChosenPet } from "./selector";
import { Pet } from "../../../lib/types/pet";
import { PetGender, PetSize, PetSpecies } from "../../../lib/enums/pet_enum";
import { getErrorMessage, toast } from "../../../lib/feedback";
import {
  EMPTY_PET_FORM,
  GENDER_LABELS,
  PET_IMAGE_TYPES,
  PET_LIMITS,
  PetFormErrors,
  PetFormValues,
  SIZE_HINTS,
  SIZE_LABELS,
  SPECIES_LABELS,
  kstDateKey,
  petToFormValues,
  toPetPayload,
  validateImageFile,
  validatePetForm,
} from "../../../lib/pets";

/** REDUX SLICE & SELECTOR */
const actionDispatch = (dispatch: Dispatch) => ({
  setChosenPet: (data: Pet | null) => dispatch(setChosenPet(data)),
});
const chosenPetRetriever = createSelector(retrieveChosenPet, (chosenPet) => ({ chosenPet }));

// Xato bo'lganda fokus shu tartibda birinchi xatoli maydonga o'tadi.
const FIELD_ORDER: (keyof PetFormValues)[] = [
  "petName",
  "petSpecies",
  "petSize",
  "petBreed",
  "petBirthDate",
  "petWeightKg",
  "petAllergies",
];
const fieldId = (field: keyof PetFormValues) => `pet-${field}`;

export default function PetForm() {
  const { petId } = useParams<{ petId?: string }>();
  const mode: "create" | "edit" = petId ? "edit" : "create";
  const history = useHistory();
  const { setChosenPet } = actionDispatch(useDispatch());
  const { chosenPet } = useSelector(chosenPetRetriever);

  const [loading, setLoading] = useState(mode === "edit");
  const [initial, setInitial] = useState<PetFormValues>(EMPTY_PET_FORM);
  const [values, setValues] = useState<PetFormValues>(EMPTY_PET_FORM);
  const [errors, setErrors] = useState<PetFormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [existingImage, setExistingImage] = useState<string | undefined>();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  /** TAHRIRLASH: pet'ni yuklash (Redux'da shu pet bo'lsa — darhol) */
  useEffect(() => {
    if (!petId) return;
    const fill = (pet: Pet) => {
      const formValues = petToFormValues(pet);
      setInitial(formValues);
      setValues(formValues);
      setExistingImage(pet.petImage);
      setLoading(false);
    };
    if (chosenPet && chosenPet._id === petId) return fill(chosenPet);

    let cancelled = false;
    new PetService()
      .getPet(petId)
      .then((pet) => {
        if (cancelled) return;
        setChosenPet(pet);
        fill(pet);
      })
      .catch((err) => {
        if (cancelled) return;
        toast.error(err);
        history.replace("/pets");
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [petId]);

  // Preview URL'ini bo'shatish (xotira oqmasin).
  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  /** HANDLERS */
  const update = <K extends keyof PetFormValues>(field: K, value: PetFormValues[K]) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (submitted) setErrors(validatePetForm(next)); // birinchi urinishdan keyin xatolar jonli yangilanadi
  };

  const handleText = (field: keyof PetFormValues) => (e: ChangeEvent<HTMLInputElement>) =>
    update(field, e.target.value as never);

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    e.target.value = ""; // o'sha faylni qayta tanlash ham onChange bersin
    if (!picked) return;
    const problem = validateImageFile(picked);
    setFileError(problem ?? "");
    if (!problem) setFile(picked);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const found = validatePetForm(values);
    setErrors(found);
    const firstInvalid = FIELD_ORDER.find((field) => found[field]);
    if (firstInvalid) {
      document.getElementById(fieldId(firstInvalid))?.focus();
      return;
    }

    setSaving(true);
    try {
      const service = new PetService();
      const payload = toPetPayload(values, mode);
      const pet =
        mode === "create" ? await service.createPet(payload, file) : await service.updatePet(petId as string, payload, file);
      setChosenPet(pet);
      toast.success(mode === "create" ? `${pet.petName} has been added.` : "Changes saved.");
      history.push(`/pets/${pet._id}`);
    } catch (err) {
      console.log("Error, PetForm submit: ", err);
      toast.error(getErrorMessage(err));
      setSaving(false);
    }
  };

  const title = mode === "create" ? "Add a pet" : `Edit ${initial.petName || "pet"}`;
  const cancelTo = mode === "create" ? "/pets" : `/pets/${petId}`;
  const today = kstDateKey(new Date());

  if (loading) {
    return (
      <div className="pf-page" aria-busy="true">
        <Container maxWidth="md">
          <Skeleton variant="text" width={260} height={56} />
          <Skeleton variant="rectangular" height={520} sx={{ mt: 3, borderRadius: 4 }} />
        </Container>
      </div>
    );
  }

  return (
    <div className="pf-page pf-pet-form-page">
      <Container maxWidth="md">
        <nav aria-label="Breadcrumb" className="pf-breadcrumb">
          <ol>
            <li>
              <Link to="/pets">My pets</Link>
            </li>
            {mode === "edit" && (
              <li>
                <Link to={`/pets/${petId}`}>{initial.petName}</Link>
              </li>
            )}
            <li aria-current="page">{mode === "create" ? "Add a pet" : "Edit"}</li>
          </ol>
        </nav>
        <header className="pf-page-head">
          <h1 className="pf-page-title">{title}</h1>
          <p className="pf-page-sub pf-muted">Fields marked * are required.</p>
        </header>

        <form className="pf-card pf-pet-form" onSubmit={handleSubmit} noValidate>
          {/* RASM */}
          <div className="pf-pet-form-photo">
            <PetPhoto
              src={preview ?? undefined}
              image={existingImage}
              name={values.petName || "Your pet"}
              className="pf-pet-form-preview"
            />
            <div>
              <input
                ref={fileInputRef}
                id="pet-photo-input"
                type="file"
                accept={PET_IMAGE_TYPES.join(",")}
                className="pf-sr-only"
                onChange={handleFile}
                aria-describedby="pet-photo-help"
              />
              <div className="pf-pet-form-photo-actions">
                <Button
                  variant="outlined"
                  startIcon={<PhotoCameraOutlined />}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {preview || existingImage ? "Change photo" : "Choose photo"}
                </Button>
                {file && (
                  <Button variant="text" onClick={() => setFile(null)}>
                    Undo
                  </Button>
                )}
              </div>
              <p id="pet-photo-help" className={`pf-field-help${fileError ? " is-error" : ""}`} role={fileError ? "alert" : undefined}>
                {fileError || "JPEG, PNG or WebP, up to 5 MB."}
              </p>
            </div>
          </div>

          <div className="pf-form-grid">
            <TextField
              id={fieldId("petName")}
              label="Name"
              required
              value={values.petName}
              onChange={handleText("petName")}
              error={Boolean(errors.petName)}
              helperText={errors.petName ?? " "}
              inputProps={{ maxLength: PET_LIMITS.nameMax + 10 }}
              className="pf-form-wide"
            />

            {/* TUR */}
            <FormControl error={Boolean(errors.petSpecies)} className="pf-form-wide" disabled={mode === "edit"}>
              <FormLabel id="pet-species-label" required>
                Species
              </FormLabel>
              <RadioGroup
                row
                aria-labelledby="pet-species-label"
                value={values.petSpecies}
                onChange={(e) => update("petSpecies", e.target.value as PetSpecies)}
                className="pf-choice-row"
              >
                {Object.values(PetSpecies).map((species, i) => (
                  <FormControlLabel
                    key={species}
                    value={species}
                    control={<Radio inputProps={i === 0 ? { id: fieldId("petSpecies") } : undefined} />}
                    label={SPECIES_LABELS[species]}
                    className="pf-choice"
                  />
                ))}
              </RadioGroup>
              <FormHelperText>
                {errors.petSpecies ?? (mode === "edit" ? "Species can't be changed after a pet is added." : " ")}
              </FormHelperText>
            </FormControl>

            {/* O'LCHAM */}
            <FormControl error={Boolean(errors.petSize)} className="pf-form-wide">
              <FormLabel id="pet-size-label" required>
                Size
              </FormLabel>
              <p className="pf-field-help" id="pet-size-help">
                Size sets grooming price and duration.
              </p>
              <RadioGroup
                row
                aria-labelledby="pet-size-label"
                aria-describedby="pet-size-help"
                value={values.petSize}
                onChange={(e) => update("petSize", e.target.value as PetSize)}
                className="pf-choice-row pf-choice-row--cards"
              >
                {Object.values(PetSize).map((size, i) => (
                  <FormControlLabel
                    key={size}
                    value={size}
                    control={<Radio inputProps={i === 0 ? { id: fieldId("petSize") } : undefined} />}
                    label={
                      <span className="pf-choice-text">
                        <span className="pf-choice-title">{SIZE_LABELS[size]}</span>
                        <span className="pf-choice-hint">{SIZE_HINTS[size]}</span>
                      </span>
                    }
                    className="pf-choice pf-choice--card"
                  />
                ))}
              </RadioGroup>
              <FormHelperText>{errors.petSize ?? " "}</FormHelperText>
            </FormControl>

            <TextField
              id={fieldId("petBreed")}
              label="Breed"
              placeholder="e.g. Maltese, Poodle"
              value={values.petBreed}
              onChange={handleText("petBreed")}
              error={Boolean(errors.petBreed)}
              helperText={errors.petBreed ?? " "}
            />

            <TextField
              select
              id="pet-petGender"
              label="Gender"
              value={values.petGender}
              onChange={(e) => update("petGender", e.target.value as PetGender | "")}
              // Backend tanlangan jinsni keyin "ko'rsatilmagan" ga qaytarmaydi — shu variant faqat bo'sh bo'lsa chiqadi.
              helperText=" "
            >
              {!initial.petGender && <MenuItem value="">Not specified</MenuItem>}
              {Object.values(PetGender).map((gender) => (
                <MenuItem key={gender} value={gender}>
                  {GENDER_LABELS[gender]}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              id={fieldId("petBirthDate")}
              label="Birth date"
              type="date"
              value={values.petBirthDate}
              onChange={handleText("petBirthDate")}
              error={Boolean(errors.petBirthDate)}
              helperText={errors.petBirthDate ?? "Approximate is fine."}
              InputLabelProps={{ shrink: true }}
              inputProps={{ max: today }}
            />

            <TextField
              id={fieldId("petWeightKg")}
              label="Weight"
              type="number"
              value={values.petWeightKg}
              onChange={handleText("petWeightKg")}
              error={Boolean(errors.petWeightKg)}
              helperText={errors.petWeightKg ?? " "}
              inputProps={{ min: 0, max: PET_LIMITS.weightMax, step: 0.1, inputMode: "decimal" }}
              InputProps={{ endAdornment: <InputAdornment position="end">kg</InputAdornment> }}
            />

            <TextField
              id={fieldId("petAllergies")}
              label="Allergies"
              placeholder="e.g. chicken, wheat"
              value={values.petAllergies}
              onChange={handleText("petAllergies")}
              error={Boolean(errors.petAllergies)}
              helperText={errors.petAllergies ?? "Separate with commas."}
              className="pf-form-wide"
            />

            <FormControlLabel
              className="pf-form-wide"
              control={
                <Checkbox
                  checked={values.petNeutered}
                  onChange={(e) => update("petNeutered", e.target.checked)}
                />
              }
              label="Neutered / spayed"
            />
          </div>

          <div className="pf-form-actions">
            <Button variant="text" component={Link} to={cancelTo} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" size="large" disabled={saving}>
              {saving ? "Saving…" : mode === "create" ? "Add pet" : "Save changes"}
            </Button>
          </div>
        </form>
      </Container>
    </div>
  );
}
