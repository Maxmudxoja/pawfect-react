// FOOTER: logo, qisqa tavsif, bo'limlar va salon bilan bog'lanish. Matnlar inglizcha (UI tili).
// Salon bilan bog'lanish ma'lumoti (telefon, manzil, ish vaqti) — Help sahifasida, /member/shop va groomer jadvallaridan.
import React from "react";
import { Container } from "@mui/material";
import { Link } from "react-router-dom";
import Logo from "../logo";
import { useGlobals } from "../../hooks/useGlobals";

export default function Footer() {
  const { authMember } = useGlobals();
  const year = new Date().getFullYear();

  return (
    <footer className="pf-footer">
      <Container className="pf-footer-inner">
        <div className="pf-footer-brand">
          <Logo size={32} />
          <p className="pf-muted">
            Pet supplies and grooming for dogs and cats. Book a groomer in
            30-minute slots and keep your pet's care history in one place.
          </p>
        </div>

        <nav className="pf-footer-col" aria-label="Footer">
          <h2 className="pf-footer-title">Explore</h2>
          <Link to="/">Home</Link>
          <Link to="/services">Grooming</Link>
          <Link to="/products">Shop</Link>
          {authMember && <Link to="/orders">Orders</Link>}
          <Link to="/help">Help</Link>
        </nav>

        <div className="pf-footer-col">
          <h2 className="pf-footer-title">Salon</h2>
          <span>Seoul, Korea</span>
          <span>Grooming by appointment</span>
          <Link to="/help">Opening hours &amp; contact</Link>
        </div>
      </Container>
      <Container>
        <p className="pf-footer-copy pf-muted">© {year} Pawfect. All rights reserved.</p>
      </Container>
    </footer>
  );
}
