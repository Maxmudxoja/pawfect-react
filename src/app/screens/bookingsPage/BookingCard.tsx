// BOOKING CARD: bitta bron — pet, xizmat, groomer, sana-vaqt (KST), davomiylik, server narxi, status va bekor qilish.
// Bekor qilish tugmasi faqat BOOKING_TRANSITIONS ruxsat berganda va boshlanishiga 2 soatdan ko'p qolganda chiqadi.
import React from "react";
import { Button } from "@mui/material";
import { Link } from "react-router-dom";
import PetPhoto from "../petsPage/PetPhoto";
import { Booking } from "../../../lib/types/booking";
import { formatKRW, formatMinutes, splitServiceName } from "../../../lib/format";
import { BOOKING_STATUS_LABELS, cancelState, formatBookingDate, formatTimeRange } from "../../../lib/booking";
import { BookingStatus, CANCEL_LIMIT_MINUTES } from "../../../lib/enums/booking_enum";

interface BookingCardProps {
  booking: Booking;
  busy: boolean;
  onCancel: (booking: Booking) => void;
}

const STATUS_CLASS: Record<BookingStatus, string> = {
  [BookingStatus.BOOKED]: "booked",
  [BookingStatus.CHECKED_IN]: "checked-in",
  [BookingStatus.DONE]: "done",
  [BookingStatus.CANCELLED]: "off",
  [BookingStatus.NO_SHOW]: "off",
};

export default function BookingCard({ booking, busy, onCancel }: BookingCardProps) {
  const pet = booking.petData?.[0];
  const service = booking.serviceData?.[0];
  const groomer = booking.groomerData?.[0];
  const name = service ? splitServiceName(service.serviceName) : { en: "Grooming" };
  const cancel = cancelState(booking);
  const titleId = `booking-${booking._id}-title`;

  return (
    <article className="pf-card pf-booking" aria-labelledby={titleId}>
      <PetPhoto image={pet?.petImage} name={pet?.petName ?? "Pet"} className="pf-booking-photo" decorative />

      <div className="pf-booking-main">
        <header className="pf-booking-head">
          <div>
            <h2 id={titleId} className="pf-booking-title">
              {name.en}
              {name.ko && (
                <span className="pf-booking-ko" lang="ko">
                  {" "}
                  {name.ko}
                </span>
              )}
            </h2>
            <p className="pf-booking-when">
              <time dateTime={booking.startAt}>{formatBookingDate(booking.startAt)}</time>
              <span aria-hidden="true"> · </span>
              <span>{formatTimeRange(booking.startAt, booking.endAt)} KST</span>
            </p>
          </div>
          <span className={`pf-status pf-status--${STATUS_CLASS[booking.bookingStatus]}`}>
            {BOOKING_STATUS_LABELS[booking.bookingStatus]}
          </span>
        </header>

        <dl className="pf-booking-facts">
          <div>
            <dt>Pet</dt>
            <dd>{pet ? <Link to={`/pets/${pet._id}`}>{pet.petName}</Link> : "Removed pet"}</dd>
          </div>
          <div>
            <dt>Groomer</dt>
            <dd>{groomer?.groomerName ?? "—"}</dd>
          </div>
          <div>
            <dt>Duration</dt>
            <dd>{formatMinutes(booking.bookingDurationMin)}</dd>
          </div>
          <div>
            <dt>Price</dt>
            <dd>{formatKRW(booking.bookingPrice)}</dd>
          </div>
        </dl>

        {booking.memberRequest && (
          <p className="pf-booking-note">
            <span className="pf-muted">Your note: </span>
            {booking.memberRequest}
          </p>
        )}
        {booking.groomerNote && (
          <p className="pf-booking-note">
            <span className="pf-muted">From the groomer: </span>
            {booking.groomerNote}
          </p>
        )}

        {cancel === "allowed" && (
          <div className="pf-booking-actions">
            <Button variant="outlined" color="error" disabled={busy} onClick={() => onCancel(booking)}>
              {busy ? "Cancelling…" : "Cancel booking"}
            </Button>
          </div>
        )}
        {cancel === "tooLate" && (
          <p className="pf-booking-hint pf-muted">
            Online cancellation closes {CANCEL_LIMIT_MINUTES / 60} hours before the start. Please call the salon.
          </p>
        )}
        {booking.bookingStatus === BookingStatus.CHECKED_IN && (
          <p className="pf-booking-hint pf-muted">Your pet is checked in — we'll take good care of them.</p>
        )}
      </div>
    </article>
  );
}
