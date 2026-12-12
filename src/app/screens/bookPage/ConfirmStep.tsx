// e) TASDIQLASH: pet, xizmat, groomer, sana-vaqt (KST), davomiylik, taxminiy narx va ixtiyoriy izoh (memberRequest, 500 belgi).
// Serverga faqat { petId, serviceId, groomerId, startAt, memberRequest? } ketadi — narx va endAt'ni server hisoblaydi.
// 409 (vaqt band bo'lib qoldi yoki pet shu vaqtda band) -> toast + bo'sh vaqtlar qayta yuklanib "time" qadamiga qaytiladi.
import React, { useState } from "react";
import { Button, TextField } from "@mui/material";
import { useHistory } from "react-router-dom";
import BookingService from "../../services/BookingService";
import { Pet } from "../../../lib/types/pet";
import { Groomer, Service } from "../../../lib/types/service";
import { MEMBER_REQUEST_MAX_LENGTH } from "../../../lib/enums/booking_enum";
import { formatKRW, formatMinutes, splitServiceName } from "../../../lib/format";
import { getErrorMessage, toast } from "../../../lib/feedback";
import { SIZE_LABELS } from "../../../lib/pets";
import { BookStep, formatDayKey, formatTimeRange, sizeOption } from "../../../lib/booking";

interface ConfirmStepProps {
  pet: Pet;
  service: Service;
  groomer: Groomer;
  startAt: string;
  memberRequest: string;
  onMemberRequestChange: (value: string) => void;
  onEdit: (step: BookStep) => void;
  onSlotTaken: () => void;
  onBooked: () => void;
}

export default function ConfirmStep(props: ConfirmStepProps) {
  const { pet, service, groomer, startAt, memberRequest, onMemberRequestChange, onEdit, onSlotTaken, onBooked } = props;
  const history = useHistory();
  const [saving, setSaving] = useState(false);
  const option = sizeOption(service, pet.petSize);
  // Ko'rsatish uchun tugash vaqti; haqiqiy endAt'ni server hisoblaydi.
  const endAt = option ? new Date(new Date(startAt).getTime() + option.durationMin * 60000).toISOString() : startAt;
  const date = startAt.slice(0, 10); // availability qiymati KST'da: "2026-12-15T10:00:00+09:00"

  const handleConfirm = async () => {
    setSaving(true);
    try {
      await new BookingService().createBooking({
        petId: pet._id,
        serviceId: service._id,
        groomerId: groomer._id,
        startAt,
        memberRequest,
      });
      onBooked();
      toast.success(`Booking confirmed — see you ${formatDayKey(date)}!`);
      history.push("/bookings");
    } catch (err: any) {
      console.log("Error, createBooking: ", err);
      const code = err?.response?.status;
      if (code === 409) {
        // Backend xabari ("This time slot is already taken" / "This pet already has a booking at this time !").
        toast.error(`${getErrorMessage(err).replace(/\s*!$/, "")}. Please choose another time.`);
        onSlotTaken();
        return;
      }
      toast.error(getErrorMessage(err));
      // Vaqt endi yaroqsiz (juda yaqin, groomer ishlamaydi, oyna tashqarisi) — vaqtni qayta tanlash kerak.
      if (code === 400) onSlotTaken();
      else setSaving(false);
    }
  };

  const rows: { label: string; value: string; edit: BookStep }[] = [
    { label: "Pet", value: `${pet.petName} · ${SIZE_LABELS[pet.petSize]} size`, edit: "pet" },
    { label: "Service", value: splitServiceName(service.serviceName).en, edit: "service" },
    { label: "Date", value: formatDayKey(date), edit: "date" },
    { label: "Time", value: `${formatTimeRange(startAt, endAt)} KST`, edit: "time" },
    { label: "Groomer", value: groomer.groomerName, edit: "time" },
  ];

  return (
    <>
      <h2 className="pf-book-step-title">Check and confirm</h2>
      <dl className="pf-confirm-list">
        {rows.map((row) => (
          <div key={row.label}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
            <dd className="pf-confirm-edit">
              <button type="button" className="pf-link-button" onClick={() => onEdit(row.edit)}>
                Change<span className="pf-sr-only"> {row.label.toLowerCase()}</span>
              </button>
            </dd>
          </div>
        ))}
        {option && (
          <div className="pf-confirm-price">
            <dt>Estimated price</dt>
            <dd>
              <strong>{formatKRW(option.price)}</strong>
              <span className="pf-muted"> · about {formatMinutes(option.durationMin)}</span>
            </dd>
          </div>
        )}
      </dl>
      <p className="pf-book-hint pf-muted">
        The final price is set by the salon when your booking is created. Free cancellation up to 2 hours before.
      </p>

      <TextField
        label="Note for the groomer (optional)"
        placeholder="e.g. sensitive ears, nervous with dryers"
        multiline
        minRows={3}
        fullWidth
        value={memberRequest}
        onChange={(e) => onMemberRequestChange(e.target.value.slice(0, MEMBER_REQUEST_MAX_LENGTH))}
        helperText={`${memberRequest.length}/${MEMBER_REQUEST_MAX_LENGTH}`}
        inputProps={{ maxLength: MEMBER_REQUEST_MAX_LENGTH }}
        className="pf-confirm-note"
      />

      <div className="pf-book-confirm-actions">
        <Button variant="contained" size="large" onClick={handleConfirm} disabled={saving}>
          {saving ? "Booking…" : "Confirm booking"}
        </Button>
      </div>
    </>
  );
}
