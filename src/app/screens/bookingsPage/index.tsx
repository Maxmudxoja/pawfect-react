// BOOKINGS PAGE (/bookings, faqat login): mening bronlarim — Upcoming / Past / Cancelled tab'lari, bekor qilish, sahifalash.
// Tab va sahifa URL'da (?tab=past&page=2). Backend /booking/my bitta status bilan filtrlaydi, shuning uchun
// tab'dagi har status alohida so'raladi va mergeBookingPages bilan birlashtiriladi (saralash backend'dagidek).
import React, { useEffect, useMemo, useState } from "react";
import { Button, Container, Skeleton, Tab, Tabs } from "@mui/material";
import { Link, useHistory, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { createSelector } from "reselect";
import BookingCard from "./BookingCard";
import LoginRequired from "../../components/loginRequired";
import BookingService from "../../services/BookingService";
import { useGlobals } from "../../hooks/useGlobals";
import { setBookings } from "./slice";
import { retrieveBookings } from "./selector";
import { Booking } from "../../../lib/types/booking";
import { LoadStatus } from "../../../lib/types/common";
import { BookingStatus } from "../../../lib/enums/booking_enum";
import { confirmAction, getErrorMessage, toast } from "../../../lib/feedback";
import { formatKRW } from "../../../lib/format";
import {
  BOOKING_TABS,
  BOOKING_TAB_DIRECTION,
  BOOKING_TAB_STATUSES,
  BookingTab,
  BookingsQuery,
  buildBookingsQuery,
  formatBookingDate,
  formatSlotTime,
  mergeBookingPages,
  parseBookingsQuery,
} from "../../../lib/booking";
import "../../../css/booking.css";

export const BOOKINGS_PAGE_SIZE = 5;
const MAX_LIMIT = 50; // backend /booking/my limit chegarasi

/** REDUX SLICE & SELECTOR */
const actionDispatch = (dispatch: Dispatch) => ({
  setBookings: (data: Booking[]) => dispatch(setBookings(data)),
});
const bookingsRetriever = createSelector(retrieveBookings, (bookings) => ({ bookings }));

const EMPTY_TEXT: Record<BookingTab, string> = {
  upcoming: "No upcoming bookings",
  past: "No past bookings yet",
  cancelled: "No cancelled bookings",
};

// Bitta status bo'yicha saralangan ro'yxatning birinchi `need` tasi (kerak bo'lsa 50 talik sahifalar bilan).
const fetchStatusUpTo = async (bookingStatus: BookingStatus, need: number): Promise<Booking[]> => {
  const service = new BookingService();
  if (need <= MAX_LIMIT) return service.getMyBookings({ bookingStatus, page: 1, limit: need });
  const result: Booking[] = [];
  for (let page = 1; result.length < need; page += 1) {
    const chunk = await service.getMyBookings({ bookingStatus, page, limit: MAX_LIMIT });
    result.push(...chunk);
    if (chunk.length < MAX_LIMIT) break;
  }
  return result;
};

interface BookingsPageProps {
  onLoginClick: () => void;
  onSignupClick: () => void;
}

export default function BookingsPage({ onLoginClick, onSignupClick }: BookingsPageProps) {
  const { authMember, authChecked } = useGlobals();

  if (!authChecked) return <BookingsSkeleton />;
  if (!authMember)
    return (
      <LoginRequired
        title="Log in to see your bookings"
        message="Your grooming bookings are saved to your account."
        onLoginClick={onLoginClick}
        onSignupClick={onSignupClick}
      />
    );
  return <BookingsList memberId={authMember._id} />;
}

function BookingsList({ memberId }: { memberId: string }) {
  const history = useHistory();
  const location = useLocation();
  const { setBookings } = actionDispatch(useDispatch());
  const { bookings } = useSelector(bookingsRetriever);
  const query = useMemo(() => parseBookingsQuery(location.search), [location.search]);
  const queryKey = buildBookingsQuery(query);

  const [status, setStatus] = useState<LoadStatus>("loading");
  const [error, setError] = useState("");
  const [hasNext, setHasNext] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const go = (next: BookingsQuery) => {
    const search = buildBookingsQuery(next);
    if (search !== location.search) history.push({ pathname: "/bookings", search });
  };

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    const { tab, page } = parseBookingsQuery(queryKey);
    // Keyingi sahifa bormi — bilish uchun har statusdan page*size+1 ta olamiz.
    const need = page * BOOKINGS_PAGE_SIZE + 1;
    Promise.all(BOOKING_TAB_STATUSES[tab].map((s) => fetchStatusUpTo(s, need)))
      .then((lists) => {
        if (cancelled) return;
        const result = mergeBookingPages(lists, BOOKING_TAB_DIRECTION[tab], page, BOOKINGS_PAGE_SIZE);
        setBookings(result.items);
        setHasNext(result.hasNext);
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
  }, [queryKey, reloadKey, memberId]);

  /** HANDLERS */
  const handleCancel = async (booking: Booking) => {
    const petName = booking.petData?.[0]?.petName ?? "your pet";
    const confirmed = await confirmAction({
      title: "Cancel this booking?",
      message: `${petName}'s grooming on ${formatBookingDate(booking.startAt)} at ${formatSlotTime(
        booking.startAt,
      )} KST (${formatKRW(booking.bookingPrice)}) will be cancelled and the time freed for others.`,
      confirmText: "Cancel booking",
      cancelText: "Keep booking",
    });
    if (!confirmed) return;

    setBusyId(booking._id);
    try {
      await new BookingService().cancelBooking(booking._id);
      toast.success("Booking cancelled");
    } catch (err: any) {
      console.log("Error, handleCancel: ", err);
      // 400 CANCEL_TOO_LATE / INVALID_STATUS_TRANSITION, 404 — server xabari + ro'yxat yangilanadi.
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
      setReloadKey((k) => k + 1);
    }
  };

  const hasPrev = query.page > 1;
  const activeTab = BOOKING_TABS.find((tab) => tab.key === query.tab) ?? BOOKING_TABS[0];

  return (
    <div className="pf-page pf-bookings">
      <Container maxWidth="md">
        <header className="pf-page-head pf-page-head--row">
          <div>
            <p className="pf-page-ko" lang="ko">
              예약 내역
            </p>
            <h1 className="pf-page-title">My bookings</h1>
            <p className="pf-page-sub pf-muted">Prices are set by the salon. Times are in Korea time (KST).</p>
          </div>
          <Button variant="contained" component={Link} to="/book">
            Book grooming
          </Button>
        </header>

        <Tabs
          value={query.tab}
          onChange={(_, value: BookingTab) => go({ tab: value, page: 1 })}
          aria-label="Booking status"
          variant="scrollable"
          allowScrollButtonsMobile
          className="pf-tabs"
        >
          {BOOKING_TABS.map((tab) => (
            <Tab
              key={tab.key}
              value={tab.key}
              label={tab.label}
              id={`bookings-tab-${tab.key}`}
              aria-controls="bookings-panel"
            />
          ))}
        </Tabs>

        <section
          id="bookings-panel"
          role="tabpanel"
          aria-labelledby={`bookings-tab-${query.tab}`}
          aria-busy={status === "loading"}
          className="pf-bookings-panel"
        >
          {status === "loading" && <BookingListSkeleton />}

          {status === "error" && (
            <div className="pf-empty">
              <p className="pf-empty-title">Couldn't load your bookings</p>
              <p className="pf-muted">{error}</p>
              <Button variant="contained" onClick={() => setReloadKey((k) => k + 1)}>
                Try again
              </Button>
            </div>
          )}

          {status === "ready" && bookings.length === 0 && (
            <div className="pf-empty">
              <p className="pf-empty-title">{hasPrev ? "No more bookings" : EMPTY_TEXT[query.tab]}</p>
              {hasPrev ? (
                <Button variant="contained" onClick={() => go({ ...query, page: 1 })}>
                  Back to first page
                </Button>
              ) : (
                <>
                  <p className="pf-muted">
                    {query.tab === "upcoming"
                      ? "Pick a service, a day and a free time — it takes about a minute."
                      : "Bookings show up here once they're finished or cancelled."}
                  </p>
                  {query.tab === "upcoming" && (
                    <Button variant="contained" component={Link} to="/book">
                      Book grooming
                    </Button>
                  )}
                </>
              )}
            </div>
          )}

          {status === "ready" && bookings.length > 0 && (
            <>
              <p className="pf-sr-only" role="status">
                {`${bookings.length} ${activeTab.label.toLowerCase()} bookings on page ${query.page}`}
              </p>
              <div className="pf-booking-list">
                {bookings.map((booking) => (
                  <BookingCard
                    key={booking._id}
                    booking={booking}
                    busy={busyId === booking._id}
                    onCancel={handleCancel}
                  />
                ))}
              </div>
            </>
          )}

          {(hasPrev || hasNext) && status !== "loading" && (
            <nav className="pf-pager" aria-label="Pagination">
              <Button variant="outlined" disabled={!hasPrev} onClick={() => go({ ...query, page: query.page - 1 })}>
                ← Previous
              </Button>
              <span className="pf-pager-page">Page {query.page}</span>
              <Button variant="outlined" disabled={!hasNext} onClick={() => go({ ...query, page: query.page + 1 })}>
                Next →
              </Button>
            </nav>
          )}
        </section>
      </Container>
    </div>
  );
}

function BookingListSkeleton() {
  return (
    <div className="pf-booking-list">
      {[0, 1].map((i) => (
        <div key={i} className="pf-card pf-booking">
          <Skeleton variant="rectangular" className="pf-booking-photo" sx={{ borderRadius: 2 }} />
          <div className="pf-booking-main">
            <Skeleton variant="text" width="40%" height={28} />
            <Skeleton variant="text" width="55%" />
            <Skeleton variant="rectangular" height={48} sx={{ mt: 2, borderRadius: 2 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function BookingsSkeleton() {
  return (
    <div className="pf-page pf-bookings" aria-busy="true">
      <Container maxWidth="md">
        <Skeleton variant="text" width={220} height={48} />
        <Skeleton variant="rectangular" height={48} sx={{ my: 3, borderRadius: 2 }} />
        <BookingListSkeleton />
      </Container>
    </div>
  );
}
