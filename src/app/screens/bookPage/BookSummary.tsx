// BOOK SUMMARY: o'ng ustunda hozirgacha tanlanganlar va taxminiy narx (yakuniy narxni server hisoblaydi).
// Telefonda yashirin — tasdiqlash qadamida to'liq xulosa bor.
import React from "react";
import { Pet } from "../../../lib/types/pet";
import { Groomer, Service } from "../../../lib/types/service";
import { formatKRW, formatMinutes, splitServiceName } from "../../../lib/format";
import { SIZE_LABELS } from "../../../lib/pets";
import { BookSelection, formatDayKey, formatSlotTime, sizeOption } from "../../../lib/booking";

interface BookSummaryProps {
  pet?: Pet;
  service?: Service;
  selection: BookSelection;
  groomers: Groomer[];
}

export default function BookSummary({ pet, service, selection, groomers }: BookSummaryProps) {
  const option = pet && service ? sizeOption(service, pet.petSize) : null;
  const slotGroomer = groomers.find((g) => g._id === selection.slotGroomerId);
  const filterGroomer = groomers.find((g) => g._id === selection.groomerId);

  return (
    <aside className="pf-card pf-book-summary" aria-label="Your booking so far">
      <h2 className="pf-book-summary-title">Your booking</h2>
      <dl>
        <div>
          <dt>Pet</dt>
          <dd>{pet ? `${pet.petName} · ${SIZE_LABELS[pet.petSize]}` : "—"}</dd>
        </div>
        <div>
          <dt>Service</dt>
          <dd>{service ? splitServiceName(service.serviceName).en : "—"}</dd>
        </div>
        <div>
          <dt>Date</dt>
          <dd>{selection.date ? formatDayKey(selection.date) : "—"}</dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>{selection.startAt ? `${formatSlotTime(selection.startAt)} KST` : "—"}</dd>
        </div>
        <div>
          <dt>Groomer</dt>
          <dd>{slotGroomer?.groomerName ?? filterGroomer?.groomerName ?? (selection.date ? "Any groomer" : "—")}</dd>
        </div>
      </dl>
      {option && (
        <p className="pf-book-summary-price">
          <span>
            Estimated
            <span className="pf-muted"> · {formatMinutes(option.durationMin)}</span>
          </span>
          <strong>{formatKRW(option.price)}</strong>
        </p>
      )}
    </aside>
  );
}
