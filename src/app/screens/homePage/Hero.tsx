// HERO: bosh sahifa boshi — sarlavha (inglizcha + koreyscha), qisqa matn, ikki tugma va illyustratsiya.
import React from "react";
import { Button, Container } from "@mui/material";
import { Link } from "react-router-dom";
import HeroIllustration from "./HeroIllustration";
import PawTrail from "./PawTrail";

export default function Hero() {
  return (
    <section className="pf-hero" aria-labelledby="hero-title">
      <PawTrail />
      <Container className="pf-hero-inner">
        <div className="pf-hero-text">
          <h1 id="hero-title" className="pf-hero-title">
            Grooming, with love.
          </h1>
          <p className="pf-hero-ko" lang="ko">
            사랑으로 돌보는 미용
          </p>
          <p className="pf-hero-lead">
            Book a groomer for your dog or cat in a few taps, keep their care
            history in one place, and shop food, snacks and toys they love.
          </p>
          <div className="pf-hero-actions">
            <Button component={Link} to="/services" variant="contained" size="large">
              Book grooming
            </Button>
            <Button component={Link} to="/products" variant="contained" color="secondary" size="large">
              Shop now
            </Button>
          </div>
        </div>
        <div className="pf-hero-visual">
          <HeroIllustration />
        </div>
      </Container>
    </section>
  );
}
