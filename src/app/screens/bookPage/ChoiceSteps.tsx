// BRON QADAMLARI: pet, xizmat va sana tanlash. Har variant — tugma (aria-pressed), bosilganda keyingi qadamga o'tiladi.
import React from "react";
import { Button } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { Link } from "react-router-dom";
import PetPhoto from "../petsPage/PetPhoto";
import { Pet } from "../../../lib/types/pet";
import { Service } from "../../../lib/types/service";
import { formatKRW, formatMinutes, splitServiceName } from "../../../lib/format";
import { SIZE_LABELS, SPECIES_LABELS } from "../../../lib/pets";
import { BookingDay, sizeOption } from "../../../lib/booking";

/** a) PET */
export function PetStep({
  pets,
  selectedId,
  onSelect,
}: {
  pets: Pet[];
  selectedId?: string;
  onSelect: (petId: string) => void;
}) {
  if (pets.length === 0) {
    return (
      <div className="pf-book-empty">
        <h2 className="pf-book-step-title">Add a pet first</h2>
        <p className="pf-muted">We need your pet's size to show the right price and grooming time.</p>
        <Button variant="contained" component={Link} to="/pets/new" startIcon={<AddIcon />}>
          Add a pet
        </Button>
      </div>
    );
  }
  return (
    <>
      <h2 className="pf-book-step-title">Who is coming in?</h2>
      <ul className="pf-option-grid" aria-label="Your pets">
        {pets.map((pet) => (
          <li key={pet._id}>
            <button
              type="button"
              className="pf-option pf-option--pet"
              aria-pressed={pet._id === selectedId}
              onClick={() => onSelect(pet._id)}
            >
              <PetPhoto image={pet.petImage} name={pet.petName} decorative className="pf-option-photo" />
              <span className="pf-option-text">
                <span className="pf-option-title">{pet.petName}</span>
                <span className="pf-option-sub">
                  {SPECIES_LABELS[pet.petSpecies]} · {SIZE_LABELS[pet.petSize]}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="pf-book-hint">
        <Link to="/pets/new">+ Add another pet</Link>
      </p>
    </>
  );
}

/** b) XIZMAT: narx va davomiylik shu pet o'lchami bo'yicha */
export function ServiceStep({
  pet,
  services,
  selectedId,
  onSelect,
}: {
  pet: Pet;
  services: Service[];
  selectedId?: string;
  onSelect: (serviceId: string) => void;
}) {
  return (
    <>
      <h2 className="pf-book-step-title">Choose a service</h2>
      <p className="pf-book-hint pf-muted">
        Prices for {pet.petName} ({SIZE_LABELS[pet.petSize].toLowerCase()} size).
      </p>
      {services.length === 0 ? (
        <p className="pf-muted">No services are available right now.</p>
      ) : (
        <ul className="pf-option-list" aria-label="Services">
          {services.map((service) => {
            const name = splitServiceName(service.serviceName);
            const option = sizeOption(service, pet.petSize);
            return (
              <li key={service._id}>
                <button
                  type="button"
                  className="pf-option pf-option--row"
                  aria-pressed={service._id === selectedId}
                  disabled={!option}
                  onClick={() => onSelect(service._id)}
                >
                  <span className="pf-option-text">
                    <span className="pf-option-title">{name.en}</span>
                    {name.ko && (
                      <span className="pf-option-sub" lang="ko">
                        {name.ko}
                      </span>
                    )}
                  </span>
                  {option && (
                    <span className="pf-option-meta">
                      <strong>{formatKRW(option.price)}</strong>
                      <span>{formatMinutes(option.durationMin)}</span>
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

/** c) SANA: KST bo'yicha bugundan 14 kun; groomer ishlamaydigan kunlar o'chiq */
export function DateStep({
  days,
  selected,
  onSelect,
}: {
  days: BookingDay[];
  selected?: string;
  onSelect: (date: string) => void;
}) {
  return (
    <>
      <h2 className="pf-book-step-title">Pick a day</h2>
      <p className="pf-book-hint pf-muted">Next two weeks, Korea time. Greyed-out days have no groomers working.</p>
      <ul className="pf-day-grid" aria-label="Available days">
        {days.map((day) => (
          <li key={day.date}>
            <button
              type="button"
              className="pf-day"
              aria-pressed={day.date === selected}
              disabled={day.disabled}
              aria-label={`${day.fullLabel}${day.disabled ? ", closed" : ""}`}
              onClick={() => onSelect(day.date)}
            >
              <span className="pf-day-label">{day.label}</span>
              <span className="pf-day-num">{day.day}</span>
              <span className="pf-day-month">{day.disabled ? "Closed" : day.month}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
