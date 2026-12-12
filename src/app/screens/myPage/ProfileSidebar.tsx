// PROFILE SIDEBAR: ballar (memberPoints), qisqa statistika (petlar soni, eng yaqin bron, yo'ldagi buyurtmalar),
// tezkor havolalar va Logout. Statistika uchta mavjud endpoint'dan olinadi; biri xato bersa, faqat o'sha qator "—".
import React, { useEffect, useState } from "react";
import { Button, Skeleton } from "@mui/material";
import Logout from "@mui/icons-material/Logout";
import { Link } from "react-router-dom";
import PetService from "../../services/PetService";
import BookingService from "../../services/BookingService";
import OrderService from "../../services/OrderService";
import { Member } from "../../../lib/types/member";
import { Booking } from "../../../lib/types/booking";
import { OrderStatus, ORDER_LIST_MAX_LIMIT } from "../../../lib/enums/order_enum";
import { formatBookingDate, formatSlotTime } from "../../../lib/booking";

interface Stats {
  pets: number | null;
  nextBooking: Booking | null | undefined; // undefined = yuklanmadi (xato)
  ordersInProgress: number | null;
}

const QUICK_LINKS = [
  { to: "/pets", label: "My pets" },
  { to: "/bookings", label: "My bookings" },
  { to: "/orders", label: "My orders" },
  { to: "/notifications", label: "Notifications" },
  { to: "/help", label: "Help & FAQ" },
];

interface ProfileSidebarProps {
  member: Member;
  onLogout: () => void;
}

export default function ProfileSidebar({ member, onLogout }: ProfileSidebarProps) {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    let cancelled = false;
    const settle = <V,>(promise: Promise<V>, fallback: V) => promise.catch(() => fallback);
    Promise.all([
      settle(
        new PetService().getMyPets().then((pets) => pets.length),
        null,
      ),
      settle(
        new BookingService().getMyBookings({ scope: "upcoming", page: 1, limit: 1 }).then((list) => list[0] ?? null),
        undefined,
      ),
      settle(
        new OrderService()
          .getMyOrders({ orderStatus: OrderStatus.PROCESS, page: 1, limit: ORDER_LIST_MAX_LIMIT })
          .then((list) => list.length),
        null,
      ),
    ]).then(([pets, nextBooking, ordersInProgress]) => {
      if (!cancelled) setStats({ pets, nextBooking, ordersInProgress });
    });
    return () => {
      cancelled = true;
    };
  }, [member._id]);

  const next = stats?.nextBooking;
  const orders = stats?.ordersInProgress;

  return (
    <aside className="pf-profile-side" aria-label="Account summary">
      <section className="pf-card pf-profile-points">
        <p className="pf-profile-points-label">Points</p>
        <p className="pf-profile-points-value">{member.memberPoints.toLocaleString("en-US")}</p>
        <p className="pf-muted pf-profile-points-hint">You earn 1 point for every paid shop order.</p>
      </section>

      <section className="pf-card pf-profile-stats" aria-labelledby="profile-stats-title">
        <h2 id="profile-stats-title" className="pf-profile-card-title">
          At a glance
        </h2>
        <dl>
          <div>
            <dt>Pets</dt>
            <dd>{stats ? stats.pets ?? "—" : <Skeleton width={24} />}</dd>
          </div>
          <div>
            <dt>Next booking</dt>
            <dd>
              {!stats ? (
                <Skeleton width={120} />
              ) : next === undefined ? (
                "—"
              ) : next === null ? (
                <Link to="/book">Book grooming</Link>
              ) : (
                <Link to="/bookings">
                  {formatBookingDate(next.startAt).replace(/, \d{4}$/, "")} · {formatSlotTime(next.startAt)}
                </Link>
              )}
            </dd>
          </div>
          <div>
            <dt>Orders in progress</dt>
            <dd>
              {!stats ? (
                <Skeleton width={24} />
              ) : orders === null || orders === undefined ? (
                "—"
              ) : orders >= ORDER_LIST_MAX_LIMIT ? (
                `${ORDER_LIST_MAX_LIMIT}+`
              ) : (
                orders
              )}
            </dd>
          </div>
        </dl>
      </section>

      <nav className="pf-card pf-profile-links" aria-label="Quick links">
        {QUICK_LINKS.map((link) => (
          <Link key={link.to} to={link.to}>
            {link.label}
            <span aria-hidden="true">→</span>
          </Link>
        ))}
      </nav>

      <Button variant="outlined" color="inherit" startIcon={<Logout />} onClick={onLogout} fullWidth>
        Log out
      </Button>
    </aside>
  );
}
