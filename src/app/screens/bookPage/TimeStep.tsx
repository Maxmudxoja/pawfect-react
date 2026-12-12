// d) GROOMER VA VAQT: groomer filtri ("Any groomer" = groomerId yuborilmaydi — backend hamma groomer bo'yicha qaytaradi)
// va /booking/availability dan bo'sh vaqtlar — ertalab / kunduz / kechqurun guruhlarida (KST).
import React, { useEffect, useState } from "react";
import { Button, Skeleton } from "@mui/material";
import BookingService from "../../services/BookingService";
import { Pet } from "../../../lib/types/pet";
import { Groomer, Service } from "../../../lib/types/service";
import { AvailableSlot } from "../../../lib/types/booking";
import { LoadStatus } from "../../../lib/types/common";
import { GroomerStatus } from "../../../lib/enums/service_enum";
import { formatMinutes, splitServiceName } from "../../../lib/format";
import { getErrorMessage } from "../../../lib/feedback";
import { formatDayKey, formatSlotTime, groupSlots, sizeOption, weekdayOfKey } from "../../../lib/booking";

interface TimeStepProps {
  pet: Pet;
  service: Service;
  date: string;
  groomers: Groomer[];
  groomerId?: string;
  selectedStartAt?: string;
  onGroomerChange: (groomerId?: string) => void;
  onSelect: (slot: AvailableSlot) => void;
  onPickAnotherDay: () => void;
}

export default function TimeStep(props: TimeStepProps) {
  const { pet, service, date, groomers, groomerId, selectedStartAt, onGroomerChange, onSelect, onPickAnotherDay } = props;
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Shu kuni ishlaydigan groomer'lar (filtr tugmalari uchun).
  const weekday = weekdayOfKey(date);
  const working = groomers.filter((g) => g.groomerStatus === GroomerStatus.ACTIVE && g.workDays.includes(weekday));
  const option = sizeOption(service, pet.petSize);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    new BookingService()
      .getAvailability({ serviceId: service._id, petId: pet._id, date, ...(groomerId ? { groomerId } : {}) })
      .then((data) => {
        if (cancelled) return;
        setSlots(data);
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
  }, [service._id, pet._id, date, groomerId, reloadKey]);

  const groups = groupSlots(slots, groomerId);
  const groomerName = working.find((g) => g._id === groomerId)?.groomerName;

  return (
    <>
      <h2 className="pf-book-step-title">Choose a time</h2>
      <p className="pf-book-hint pf-muted">
        {formatDayKey(date)} · {splitServiceName(service.serviceName).en}
        {option ? ` takes about ${formatMinutes(option.durationMin)} for ${pet.petName}` : ""}. Times are in Korea time.
      </p>

      <div className="pf-groomer-filter" role="group" aria-label="Groomer">
        <button
          type="button"
          className="pf-filter-chip"
          aria-pressed={!groomerId}
          onClick={() => onGroomerChange(undefined)}
        >
          Any groomer
        </button>
        {working.map((g) => (
          <button
            key={g._id}
            type="button"
            className="pf-filter-chip"
            aria-pressed={g._id === groomerId}
            onClick={() => onGroomerChange(g._id)}
          >
            {g.groomerName}
          </button>
        ))}
      </div>

      {status === "loading" && (
        <div className="pf-slot-grid" aria-busy="true">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} variant="rectangular" height={44} sx={{ borderRadius: 2 }} />
          ))}
        </div>
      )}

      {status === "error" && (
        <div className="pf-book-empty">
          <p className="pf-empty-title">Couldn't load free times</p>
          <p className="pf-muted">{error}</p>
          <Button variant="contained" onClick={() => setReloadKey((k) => k + 1)}>
            Try again
          </Button>
        </div>
      )}

      {status === "ready" && groups.length === 0 && (
        <div className="pf-book-empty">
          <p className="pf-empty-title">No free times{groomerName ? ` with ${groomerName}` : ""} on this day</p>
          <p className="pf-muted">
            {groomerName ? "Try any groomer, or pick another day." : "Fully booked or too close to now — please pick another day."}
          </p>
          <div className="pf-book-empty-actions">
            {groomerName && (
              <Button variant="outlined" onClick={() => onGroomerChange(undefined)}>
                Any groomer
              </Button>
            )}
            <Button variant="contained" onClick={onPickAnotherDay}>
              Pick another day
            </Button>
          </div>
        </div>
      )}

      {status === "ready" &&
        groups.map((group) => (
          <section key={group.key} className="pf-slot-group" aria-labelledby={`slots-${group.key}`}>
            <h3 id={`slots-${group.key}`} className="pf-slot-group-title">
              {group.label}
            </h3>
            <ul className="pf-slot-grid">
              {group.slots.map((slot) => (
                <li key={`${slot.startAt}-${slot.groomerId}`}>
                  <button
                    type="button"
                    className="pf-slot"
                    aria-pressed={slot.startAt === selectedStartAt}
                    aria-label={`${formatSlotTime(slot.startAt)} with ${slot.groomerName}`}
                    onClick={() => onSelect(slot)}
                  >
                    <span className="pf-slot-time">{formatSlotTime(slot.startAt)}</span>
                    {!groomerId && <span className="pf-slot-groomer">{slot.groomerName}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
    </>
  );
}
