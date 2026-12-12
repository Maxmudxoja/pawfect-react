// BOOK PAGE (/book, faqat login): grooming bron qilish — 5 qadam: pet -> xizmat -> sana -> groomer va vaqt -> tasdiqlash.
// Barcha tanlovlar URL'da (/book?step=time&petId=...&serviceId=...&date=...) — brauzer Back/Forward ishlaydi,
// sahifani yangilasa ham tanlovlar yo'qolmaydi; ?petId= va ?serviceId= havolalardan oldindan tanlanadi.
// Pet, xizmat va groomer ro'yxati faqat shu sahifa uchun (vaqtinchalik forma holati) — shuning uchun Redux emas, lokal state.
import React, { useEffect, useMemo, useState } from "react";
import { Button, Container, Skeleton } from "@mui/material";
import { useHistory, useLocation } from "react-router-dom";
import { useGlobals } from "../../hooks/useGlobals";
import LoginRequired from "../../components/loginRequired";
import PetService from "../../services/PetService";
import ServiceService from "../../services/ServiceService";
import GroomerService from "../../services/GroomerService";
import BookStepper from "./BookStepper";
import BookSummary from "./BookSummary";
import { PetStep, ServiceStep, DateStep } from "./ChoiceSteps";
import TimeStep from "./TimeStep";
import ConfirmStep from "./ConfirmStep";
import { Pet } from "../../../lib/types/pet";
import { Groomer, Service } from "../../../lib/types/service";
import { LoadStatus } from "../../../lib/types/common";
import { getErrorMessage } from "../../../lib/feedback";
import {
  BOOK_STEPS,
  BookQuery,
  BookSelection,
  BookStep,
  bookingDays,
  buildBookQuery,
  changeSelection,
  firstIncompleteStep,
  isBookableDate,
  parseBookQuery,
  resolveStep,
} from "../../../lib/booking";
import "../../../css/booking.css";

export interface BookData {
  pets: Pet[];
  services: Service[];
  groomers: Groomer[];
}

interface BookPageProps {
  onLoginClick: () => void;
  onSignupClick: () => void;
}

export default function BookPage({ onLoginClick, onSignupClick }: BookPageProps) {
  const { authMember, authChecked } = useGlobals();

  if (!authChecked) return <BookSkeleton />;
  if (!authMember)
    return (
      <LoginRequired
        title="Log in to book grooming"
        message="Bookings are linked to your pets, so we need you to log in first."
        onLoginClick={onLoginClick}
        onSignupClick={onSignupClick}
      />
    );
  return <BookFlow />;
}

function BookFlow() {
  const history = useHistory();
  const location = useLocation();
  const [data, setData] = useState<BookData>({ pets: [], services: [], groomers: [] });
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [memberRequest, setMemberRequest] = useState(""); // qadamlar orasida saqlanadi
  const [slotsKey, setSlotsKey] = useState(0); //            409 dan keyin bo'sh vaqtlarni qayta yuklash uchun

  /** MA'LUMOT: pet'lar, xizmatlar, groomer'lar — bir marta */
  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    Promise.all([new PetService().getMyPets(), new ServiceService().getServices(), new GroomerService().getGroomers()])
      .then(([pets, services, groomers]) => {
        if (cancelled) return;
        setData({ pets, services, groomers });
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
  }, [reloadKey]);

  /** URL -> tekshirilgan tanlov va qadam */
  const hasStepParam = new URLSearchParams(location.search).has("step");
  const query = useMemo(() => parseBookQuery(location.search), [location.search]);
  const days = useMemo(() => bookingDays(data.groomers), [data.groomers]);

  // URL'dagi qiymatlar ro'yxatlarda bo'lmasa (o'chirilgan pet, noto'g'ri sana ...) tashlab yuboriladi.
  const selection: BookSelection = useMemo(() => {
    if (status !== "ready") return {};
    let sel: BookSelection = { ...query };
    delete (sel as Partial<BookQuery>).step;
    if (sel.petId && !data.pets.some((p) => p._id === sel.petId)) sel = changeSelection(sel, { petId: undefined });
    if (sel.serviceId && !data.services.some((s) => s._id === sel.serviceId))
      sel = changeSelection(sel, { serviceId: undefined });
    if (sel.date && (!isBookableDate(sel.date) || days.find((d) => d.date === sel.date)?.disabled))
      sel = changeSelection(sel, { date: undefined });
    if (sel.groomerId && !data.groomers.some((g) => g._id === sel.groomerId))
      sel = changeSelection(sel, { groomerId: undefined });
    if (sel.startAt && (!sel.date || !sel.startAt.startsWith(sel.date) || !sel.slotGroomerId))
      sel = { ...sel, startAt: undefined, slotGroomerId: undefined };
    return sel;
  }, [status, query, data, days]);

  // Qadam: URL'da yo'q bo'lsa — birinchi tugallanmagan qadam (?petId=... bilan kelganda pet qadami o'tkaziladi).
  const step: BookStep = resolveStep(hasStepParam ? query.step : firstIncompleteStep(selection), selection);

  // URL tozalangan tanlovdan farq qilsa — almashtiriladi (tarixga yozilmaydi).
  useEffect(() => {
    if (status !== "ready") return;
    const canonical = buildBookQuery({ ...selection, step });
    if (canonical !== location.search) history.replace({ pathname: "/book", search: canonical });
  }, [status, selection, step, location.search, history]);

  /** NAVIGATSIYA */
  const goTo = (nextStep: BookStep, sel: BookSelection = selection) => {
    history.push({ pathname: "/book", search: buildBookQuery({ ...sel, step: nextStep }) });
    window.scrollTo({ top: 0 });
  };

  // Tanlov -> bog'liq keyingi tanlovlar tozalanadi -> birinchi tugallanmagan qadamga o'tiladi.
  const choose = (patch: Partial<BookSelection>) => {
    const next = changeSelection(selection, patch);
    goTo(firstIncompleteStep(next), next);
  };

  // Groomer filtri qadamni o'zgartirmaydi (shu "time" qadamida qoladi).
  const filterGroomer = (groomerId?: string) => {
    const next = changeSelection(selection, { groomerId });
    history.replace({ pathname: "/book", search: buildBookQuery({ ...next, step: "time" }) });
  };

  const goBack = () => {
    const index = BOOK_STEPS.indexOf(step);
    if (index > 0) goTo(BOOK_STEPS[index - 1]);
  };

  // 409 (vaqt band bo'lib qoldi): tanlangan vaqt tozalanadi, bo'sh vaqtlar qayta yuklanadi, "time" qadamiga qaytiladi.
  const handleSlotTaken = () => {
    setSlotsKey((k) => k + 1);
    goTo("time", { ...selection, startAt: undefined, slotGroomerId: undefined });
  };

  if (status === "loading") return <BookSkeleton />;
  if (status === "error") {
    return (
      <div className="pf-page">
        <Container maxWidth="md">
          <div className="pf-empty">
            <p className="pf-empty-title">Couldn't load booking options</p>
            <p className="pf-muted">{error}</p>
            <Button variant="contained" onClick={() => setReloadKey((k) => k + 1)}>
              Try again
            </Button>
          </div>
        </Container>
      </div>
    );
  }

  const pet = data.pets.find((p) => p._id === selection.petId);
  const service = data.services.find((s) => s._id === selection.serviceId);
  const groomer = data.groomers.find((g) => g._id === selection.slotGroomerId);

  return (
    <div className="pf-page pf-book">
      <Container>
        <header className="pf-page-head">
          <p className="pf-page-ko" lang="ko">
            미용 예약
          </p>
          <h1 className="pf-page-title">Book grooming</h1>
        </header>

        <BookStepper step={step} selection={selection} onStepClick={(s) => goTo(s)} />

        <div className="pf-book-layout">
          <section className="pf-card pf-book-panel" aria-live="polite">
            {step === "pet" && <PetStep pets={data.pets} selectedId={selection.petId} onSelect={(petId) => choose({ petId })} />}
            {step === "service" && pet && (
              <ServiceStep
                pet={pet}
                services={data.services}
                selectedId={selection.serviceId}
                onSelect={(serviceId) => choose({ serviceId })}
              />
            )}
            {step === "date" && (
              <DateStep days={days} selected={selection.date} onSelect={(date) => choose({ date })} />
            )}
            {step === "time" && pet && service && selection.date && (
              <TimeStep
                key={slotsKey}
                pet={pet}
                service={service}
                date={selection.date}
                groomers={data.groomers}
                groomerId={selection.groomerId}
                selectedStartAt={selection.startAt}
                onGroomerChange={filterGroomer}
                onSelect={(slot) => choose({ startAt: slot.startAt, slotGroomerId: slot.groomerId })}
                onPickAnotherDay={() => goTo("date")}
              />
            )}
            {step === "confirm" && pet && service && groomer && selection.startAt && (
              <ConfirmStep
                pet={pet}
                service={service}
                groomer={groomer}
                startAt={selection.startAt}
                memberRequest={memberRequest}
                onMemberRequestChange={setMemberRequest}
                onEdit={(s) => goTo(s)}
                onSlotTaken={handleSlotTaken}
                onBooked={() => setMemberRequest("")}
              />
            )}

            {step !== "pet" && (
              <div className="pf-book-nav">
                <Button variant="text" onClick={goBack}>
                  ← Back
                </Button>
              </div>
            )}
          </section>

          <BookSummary pet={pet} service={service} selection={selection} groomers={data.groomers} />
        </div>
      </Container>
    </div>
  );
}

function BookSkeleton() {
  return (
    <div className="pf-page" aria-busy="true">
      <Container>
        <Skeleton variant="text" width={240} height={56} />
        <Skeleton variant="rectangular" height={44} sx={{ my: 3, borderRadius: 2 }} />
        <Skeleton variant="rectangular" height={360} sx={{ borderRadius: 4 }} />
      </Container>
    </div>
  );
}
