// PET SAHIFASI (/pets/:petId): asosiy ma'lumot, vaksinalar (user qo'sha oladi — backend /pet/vaccination/add),
// "Notes from the shop" (petCareNotes — faqat salon yozadi, bu yerda faqat o'qiladi; bo'sh bo'lsa bo'lim yo'q),
// tahrirlash, o'chirish (tasdiqlash bilan, soft delete) va "Book grooming" (/book?petId=... — pet oldindan tanlanadi).
import React, { FormEvent, useEffect, useRef, useState } from "react";
import { Button, Container, Skeleton, TextField } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditOutlined from "@mui/icons-material/EditOutlined";
import DeleteOutline from "@mui/icons-material/DeleteOutline";
import ContentCut from "@mui/icons-material/ContentCut";
import { Link, useHistory, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { createSelector } from "reselect";
import PetPhoto from "./PetPhoto";
import PetService from "../../services/PetService";
import { setChosenPet } from "./slice";
import { retrieveChosenPet } from "./selector";
import { Pet } from "../../../lib/types/pet";
import { confirmAction, getErrorMessage, toast } from "../../../lib/feedback";
import { formatDate } from "../../../lib/format";
import {
  GENDER_LABELS,
  SIZE_LABELS,
  SPECIES_LABELS,
  VACCINE_NAME_MAX,
  VaccinationFormErrors,
  VaccinationFormValues,
  formatPetWeight,
  kstDateKey,
  kstMidnightIso,
  petAge,
  vaccinationRows,
  vaccineStatusLabel,
  validateVaccinationForm,
} from "../../../lib/pets";

/** REDUX SLICE & SELECTOR */
const actionDispatch = (dispatch: Dispatch) => ({
  setChosenPet: (data: Pet | null) => dispatch(setChosenPet(data)),
});
const chosenPetRetriever = createSelector(retrieveChosenPet, (chosenPet) => ({ chosenPet }));

type DetailStatus = "loading" | "ready" | "notFound" | "error";

export default function PetDetail() {
  const { petId } = useParams<{ petId: string }>();
  const history = useHistory();
  const { setChosenPet } = actionDispatch(useDispatch());
  const { chosenPet } = useSelector(chosenPetRetriever);
  const [status, setStatus] = useState<DetailStatus>(chosenPet?._id === petId ? "ready" : "loading");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [addingVaccine, setAddingVaccine] = useState(false);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  // Har ochilishda serverdan yangilanadi (Redux'dagi nusxa darhol ko'rinadi, keyin almashtiriladi).
  useEffect(() => {
    let cancelled = false;
    if (chosenPet?._id !== petId) setStatus("loading");
    new PetService()
      .getPet(petId)
      .then((pet) => {
        if (cancelled) return;
        setChosenPet(pet);
        setStatus("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        if (err?.response?.status === 404) return setStatus("notFound");
        setError(getErrorMessage(err));
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [petId, reloadKey]);

  if (status === "loading" || (status === "ready" && chosenPet?._id !== petId)) return <DetailSkeleton />;

  if (status === "notFound" || status === "error") {
    return (
      <div className="pf-page">
        <Container maxWidth="md">
          <div className="pf-empty">
            <h1 className="pf-empty-title">{status === "notFound" ? "Pet not found" : "Couldn't load this pet"}</h1>
            <p className="pf-muted">
              {status === "notFound" ? "It may have been removed from your pets." : error}
            </p>
            {status === "error" ? (
              <Button variant="contained" onClick={() => setReloadKey((k) => k + 1)}>
                Try again
              </Button>
            ) : (
              <Button variant="contained" component={Link} to="/pets">
                Back to my pets
              </Button>
            )}
          </div>
        </Container>
      </div>
    );
  }

  const pet = chosenPet as Pet;
  const age = petAge(pet.petBirthDate);
  const weight = formatPetWeight(pet.petWeightKg);
  const rows = vaccinationRows(pet.petVaccinations ?? []);
  const notes = pet.petCareNotes?.trim();
  const subtitle = [
    pet.petBreed,
    `${SIZE_LABELS[pet.petSize]} size`,
    pet.petGender ? GENDER_LABELS[pet.petGender] : null,
    pet.petNeutered ? "Neutered" : null,
  ]
    .filter(Boolean)
    .join(" · ");

  /** HANDLERS */
  const handleDelete = async () => {
    const confirmed = await confirmAction({
      title: `Remove ${pet.petName}?`,
      message: `${pet.petName} will no longer appear in My pets or when booking. Past grooming records are kept.`,
      confirmText: "Remove pet",
      cancelText: "Keep",
    });
    if (!confirmed) return;
    setDeleting(true);
    try {
      await new PetService().removePet(pet._id);
      setChosenPet(null);
      toast.success(`${pet.petName} has been removed.`);
      history.push("/pets");
    } catch (err: any) {
      console.log("Error, handleDelete: ", err);
      // 409: kelgusi (BOOKED / CHECKED_IN) bronlari bor — backend xabari ko'rsatiladi, sahifada qolamiz.
      // 404: pet allaqachon yo'q — ro'yxatga qaytamiz.
      toast.error(
        err?.response?.status === 409
          ? getErrorMessage(err) // "This pet has upcoming bookings. Cancel them first."
          : `Couldn't remove ${pet.petName}. ${getErrorMessage(err)}`,
      );
      setDeleting(false);
      if (err?.response?.status === 404) history.push("/pets");
    }
  };

  const closeVaccineForm = () => {
    setAddingVaccine(false);
    window.setTimeout(() => addButtonRef.current?.focus(), 0); // fokus tugmaga qaytadi
  };

  return (
    <div className="pf-page pf-pet-detail">
      <Container maxWidth="md">
        <nav aria-label="Breadcrumb" className="pf-breadcrumb">
          <ol>
            <li>
              <Link to="/pets">My pets</Link>
            </li>
            <li aria-current="page">{pet.petName}</li>
          </ol>
        </nav>

        {/* ASOSIY MA'LUMOT */}
        <section className="pf-card pf-pet-hero" aria-labelledby="pet-name">
          <PetPhoto image={pet.petImage} name={pet.petName} className="pf-pet-hero-photo" />
          <div className="pf-pet-hero-info">
            <div className="pf-pet-hero-title">
              <h1 id="pet-name">{pet.petName}</h1>
              <span className="pf-pet-species">{SPECIES_LABELS[pet.petSpecies]}</span>
            </div>
            <p className="pf-muted pf-pet-hero-sub">{subtitle}</p>

            <dl className="pf-pet-facts pf-pet-facts--wide">
              <div>
                <dt>Age</dt>
                <dd>
                  {age ?? "—"}
                  {pet.petBirthDate && <span className="pf-pet-fact-note">Born {formatDate(pet.petBirthDate)}</span>}
                </dd>
              </div>
              <div>
                <dt>Weight</dt>
                <dd>{weight ?? "—"}</dd>
              </div>
              <div className="pf-pet-fact-allergies">
                <dt>Allergies</dt>
                <dd>
                  {pet.petAllergies?.length ? (
                    <ul className="pf-tag-list">
                      {pet.petAllergies.map((allergy) => (
                        <li key={allergy}>{allergy}</li>
                      ))}
                    </ul>
                  ) : (
                    "None noted"
                  )}
                </dd>
              </div>
            </dl>

            <div className="pf-pet-hero-actions">
              <Button
                variant="contained"
                component={Link}
                to={`/book?petId=${encodeURIComponent(pet._id)}`}
                startIcon={<ContentCut />}
              >
                Book grooming for {pet.petName}
              </Button>
              <Button variant="outlined" component={Link} to={`/pets/${pet._id}/edit`} startIcon={<EditOutlined />}>
                Edit
              </Button>
              <Button color="error" onClick={handleDelete} disabled={deleting} startIcon={<DeleteOutline />}>
                {deleting ? "Removing…" : "Remove"}
              </Button>
            </div>
          </div>
        </section>

        {/* SALON IZOHLARI: faqat o'qish */}
        {notes && (
          <section className="pf-card pf-pet-notes" aria-labelledby="pet-notes-title">
            <h2 id="pet-notes-title" className="pf-pet-section-title">
              Notes from the shop
            </h2>
            <p className="pf-pet-notes-text">{notes}</p>
            <p className="pf-muted pf-pet-notes-foot">Written by our groomers after each visit.</p>
          </section>
        )}

        {/* VAKSINALAR */}
        <section className="pf-card pf-pet-vaccines" aria-labelledby="pet-vaccines-title">
          <div className="pf-pet-section-head">
            <h2 id="pet-vaccines-title" className="pf-pet-section-title">
              Vaccinations
            </h2>
            {!addingVaccine && (
              <Button ref={addButtonRef} variant="outlined" startIcon={<AddIcon />} onClick={() => setAddingVaccine(true)}>
                Add vaccination
              </Button>
            )}
          </div>

          {addingVaccine && (
            <VaccinationForm
              petId={pet._id}
              onCancel={closeVaccineForm}
              onAdded={(updated) => {
                setChosenPet(updated);
                toast.success("Vaccination added.");
                closeVaccineForm();
              }}
            />
          )}

          {rows.length === 0 ? (
            <p className="pf-muted pf-pet-vaccines-empty">No vaccinations recorded yet.</p>
          ) : (
            <table className="pf-vaccine-table">
              <thead>
                <tr>
                  <th scope="col">Vaccine</th>
                  <th scope="col">Given</th>
                  <th scope="col">Next due</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ vaccination, renewed, status }, i) => (
                  <tr key={vaccination._id ?? i} className={renewed ? "is-renewed" : undefined}>
                    <th scope="row" data-label="Vaccine">
                      {vaccination.vaccineName}
                    </th>
                    <td data-label="Given">{formatDate(vaccination.vaccinatedAt)}</td>
                    <td data-label="Next due">{vaccination.nextDueAt ? formatDate(vaccination.nextDueAt) : "—"}</td>
                    <td data-label="Status">
                      <span className={`pf-vstatus pf-vstatus--${renewed ? "renewed" : status.kind}`}>
                        {renewed ? "Renewed" : vaccineStatusLabel(status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="pf-muted pf-pet-vaccines-foot">
            We remind you 7 days before a vaccination is due. Dates are in Korea time.
          </p>
        </section>
      </Container>
    </div>
  );
}

/** VAKSINA QO'SHISH FORMASI (backend tekshiruvlari bilan bir xil: nom shart, sana kelajakda emas, keyingisi undan keyin). */
function VaccinationForm({
  petId,
  onAdded,
  onCancel,
}: {
  petId: string;
  onAdded: (pet: Pet) => void;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<VaccinationFormValues>({ vaccineName: "", vaccinatedAt: "", nextDueAt: "" });
  const [errors, setErrors] = useState<VaccinationFormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const today = kstDateKey(new Date());

  const update = (field: keyof VaccinationFormValues, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (submitted) setErrors(validateVaccinationForm(next));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const found = validateVaccinationForm(values);
    setErrors(found);
    const first = (["vaccineName", "vaccinatedAt", "nextDueAt"] as const).find((f) => found[f]);
    if (first) {
      document.getElementById(`vaccine-${first}`)?.focus();
      return;
    }
    setSaving(true);
    try {
      const pet = await new PetService().addVaccination({
        petId,
        vaccineName: values.vaccineName.trim(),
        vaccinatedAt: kstMidnightIso(values.vaccinatedAt),
        ...(values.nextDueAt ? { nextDueAt: kstMidnightIso(values.nextDueAt) } : {}),
      });
      onAdded(pet);
    } catch (err) {
      console.log("Error, addVaccination: ", err);
      toast.error(getErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form className="pf-vaccine-form" onSubmit={handleSubmit} noValidate aria-label="Add vaccination">
      <TextField
        id="vaccine-vaccineName"
        label="Vaccine"
        placeholder="e.g. DHPPL, Rabies"
        required
        autoFocus
        value={values.vaccineName}
        onChange={(e) => update("vaccineName", e.target.value)}
        error={Boolean(errors.vaccineName)}
        helperText={errors.vaccineName ?? " "}
        inputProps={{ maxLength: VACCINE_NAME_MAX + 10 }}
        className="pf-form-wide"
      />
      <TextField
        id="vaccine-vaccinatedAt"
        label="Date given"
        type="date"
        required
        value={values.vaccinatedAt}
        onChange={(e) => update("vaccinatedAt", e.target.value)}
        error={Boolean(errors.vaccinatedAt)}
        helperText={errors.vaccinatedAt ?? " "}
        InputLabelProps={{ shrink: true }}
        inputProps={{ max: today }}
      />
      <TextField
        id="vaccine-nextDueAt"
        label="Next due (optional)"
        type="date"
        value={values.nextDueAt}
        onChange={(e) => update("nextDueAt", e.target.value)}
        error={Boolean(errors.nextDueAt)}
        helperText={errors.nextDueAt ?? " "}
        InputLabelProps={{ shrink: true }}
        inputProps={{ min: values.vaccinatedAt || undefined }}
      />
      <div className="pf-form-actions pf-form-wide">
        <Button variant="text" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" variant="contained" disabled={saving}>
          {saving ? "Saving…" : "Save vaccination"}
        </Button>
      </div>
    </form>
  );
}

function DetailSkeleton() {
  return (
    <div className="pf-page" aria-busy="true">
      <Container maxWidth="md">
        <Skeleton variant="text" width={160} />
        <Skeleton variant="rectangular" height={260} sx={{ mt: 2, borderRadius: 4 }} />
        <Skeleton variant="rectangular" height={180} sx={{ mt: 3, borderRadius: 4 }} />
      </Container>
    </div>
  );
}
