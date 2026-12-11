// MENING PET'LARIM (/pets): kartochkalar — rasm, ism, tur, zot, o'lcham, yosh, og'irlik va eng yaqin vaksina belgisi.
import React, { CSSProperties, useEffect, useState } from "react";
import { Button, Container, Skeleton } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { createSelector } from "reselect";
import PetPhoto from "./PetPhoto";
import PetService from "../../services/PetService";
import { setPets } from "./slice";
import { retrievePets } from "./selector";
import { Pet } from "../../../lib/types/pet";
import { LoadStatus } from "../../../lib/types/common";
import { getErrorMessage } from "../../../lib/feedback";
import {
  SIZE_LABELS,
  SPECIES_LABELS,
  formatPetWeight,
  nextVaccineDue,
  petAge,
  vaccineStatusLabel,
} from "../../../lib/pets";

/** REDUX SLICE & SELECTOR */
const actionDispatch = (dispatch: Dispatch) => ({
  setPets: (data: Pet[]) => dispatch(setPets(data)),
});
const petsRetriever = createSelector(retrievePets, (pets) => ({ pets }));

export default function PetList() {
  const { setPets } = actionDispatch(useDispatch());
  const { pets } = useSelector(petsRetriever);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    new PetService()
      .getMyPets()
      .then((data) => {
        if (cancelled) return;
        setPets(data);
        setStatus("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getErrorMessage(err));
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey]);

  return (
    <div className="pf-page pf-pets">
      <Container>
        <header className="pf-page-head pf-page-head--row">
          <div>
            <p className="pf-page-ko" lang="ko">
              우리 아이들
            </p>
            <h1 className="pf-page-title">My pets</h1>
            <p className="pf-page-sub pf-muted">Profiles, vaccinations and notes from our groomers.</p>
          </div>
          {status === "ready" && pets.length > 0 && (
            <Button variant="contained" component={Link} to="/pets/new" startIcon={<AddIcon />}>
              Add pet
            </Button>
          )}
        </header>

        {status === "loading" && (
          <div className="pf-grid pf-pet-grid" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="pf-card pf-pet-card">
                <Skeleton variant="rectangular" sx={{ aspectRatio: "4 / 3", height: "auto" }} />
                <div className="pf-pet-card-body">
                  <Skeleton variant="text" width="50%" height={30} />
                  <Skeleton variant="text" width="70%" />
                  <Skeleton variant="text" width="40%" />
                </div>
              </div>
            ))}
          </div>
        )}

        {status === "error" && (
          <div className="pf-empty">
            <p className="pf-empty-title">Couldn't load your pets</p>
            <p className="pf-muted">{error}</p>
            <Button variant="contained" onClick={() => setReloadKey((k) => k + 1)}>
              Try again
            </Button>
          </div>
        )}

        {status === "ready" && pets.length === 0 && (
          <div className="pf-empty pf-pets-empty">
            <p className="pf-empty-title">Add your first pet</p>
            <p className="pf-muted">
              Save your pet's size, birthday and vaccinations once — booking grooming gets quicker.
            </p>
            <Button variant="contained" component={Link} to="/pets/new" startIcon={<AddIcon />}>
              Add your first pet
            </Button>
          </div>
        )}

        {status === "ready" && pets.length > 0 && (
          <ul className="pf-grid pf-pet-grid" aria-label="Your pets">
            {pets.map((pet, index) => (
              <PetCard key={pet._id} pet={pet} index={index} />
            ))}
          </ul>
        )}
      </Container>
    </div>
  );
}

function PetCard({ pet, index }: { pet: Pet; index: number }) {
  const age = petAge(pet.petBirthDate);
  const weight = formatPetWeight(pet.petWeightKg);
  const due = nextVaccineDue(pet.petVaccinations ?? []);
  const alert = due && (due.status.kind === "overdue" || due.status.kind === "dueSoon") ? due : null;

  return (
    <li className="pf-card pf-pet-card" style={{ "--i": index } as CSSProperties}>
      <PetPhoto image={pet.petImage} name={pet.petName} decorative className="pf-pet-card-photo" />
      <div className="pf-pet-card-body">
        <div className="pf-pet-card-top">
          <h2 className="pf-pet-card-name">
            {/* Butun kartochka bosiladi (havola ::after bilan cho'zilgan), lekin ekran o'quvchiga bitta havola. */}
            <Link to={`/pets/${pet._id}`} className="pf-pet-card-link">
              {pet.petName}
            </Link>
          </h2>
          <span className="pf-pet-species">{SPECIES_LABELS[pet.petSpecies]}</span>
        </div>
        <p className="pf-pet-card-sub pf-muted">
          {[pet.petBreed, SIZE_LABELS[pet.petSize]].filter(Boolean).join(" · ")}
        </p>
        <dl className="pf-pet-facts">
          <div>
            <dt>Age</dt>
            <dd>{age ?? "—"}</dd>
          </div>
          <div>
            <dt>Weight</dt>
            <dd>{weight ?? "—"}</dd>
          </div>
        </dl>
        {alert && (
          <p className={`pf-vaccine-badge pf-vaccine-badge--${alert.status.kind}`}>
            <span className="pf-vaccine-badge-label">{vaccineStatusLabel(alert.status)}</span>
            <span className="pf-vaccine-badge-name">{alert.vaccination.vaccineName}</span>
          </p>
        )}
      </div>
    </li>
  );
}
