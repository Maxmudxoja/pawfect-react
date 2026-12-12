// HERO: to'liq kenglikdagi foto slayder (Swiper, fade). Har slaydda chap pastda o'z matnimiz va tugmalar.
// ~6 soniyada almashadi; sichqoncha ustida yoki ichida fokus bo'lsa — pauza. prefers-reduced-motion: reduce bo'lsa
// avtomatik almashish va fade o'chadi — faqat ‹ › tugmalari va nuqtalar bilan.
// Rasmlar: public/hero/*.webp (odatda 1920 va 960 px, srcset), birinchisi eager + fetchpriority="high", qolganlari lazy.
// Faol bo'lmagan slayd matni CSS'da visibility: hidden — tugmalari Tab bilan tanlanmaydi (aria-hidden bilan mos).
import React, { useEffect, useRef, useState } from "react";
import { Button, Container, IconButton } from "@mui/material";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import ChevronRight from "@mui/icons-material/ChevronRight";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade } from "swiper/modules";
import type { SwiperInstance } from "../../../lib/types/swiper";
import { useGlobals } from "../../hooks/useGlobals";
import { formatKRW } from "../../../lib/format";
import { FREE_DELIVERY_MIN } from "../../../lib/enums/order_enum";
import { VACCINE_DUE_DAYS } from "../../../lib/enums/notification_enum";
import "swiper/css";
import "swiper/css/effect-fade";

const AUTOPLAY_MS = 6000;
const FADE_MS = 700;
const HERO_DIR = `${process.env.PUBLIC_URL}/hero`;

interface HeroAction {
  label: string;
  to?: string;
  onClick?: () => void;
  color: "primary" | "secondary";
}

interface HeroSlide {
  key: string;
  image: string; //    public/hero/<image>-<kenglik>.webp
  widths: number[]; // mavjud kengliklar (kichikdan kattaga); asl rasm kichik bo'lsa kattalashtirilmaydi
  alt: string;
  position: string; // object-position: yuz kesilmasin (desktop'da keng, telefonda kvadratga yaqin kadr)
  shade?: "left"; //   "left": soya faqat chapdan (matn ortida) — o'ngdagi yuz/ko'zlar ochiq qoladi
  title: string;
  ko: string;
  lead: string;
  actions: HeroAction[];
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

interface HeroProps {
  onSignupClick: () => void;
}

export default function Hero({ onSignupClick }: HeroProps) {
  const { authMember } = useGlobals();
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [active, setActive] = useState(0);
  const [reduced] = useState(prefersReducedMotion);
  const hovered = useRef(false);
  const focused = useRef(false);

  const slides: HeroSlide[] = [
    {
      key: "grooming",
      image: "grooming",
      widths: [960, 1920],
      alt: "A groomer gently combing a fluffy white Pomeranian on a grooming table",
      position: "58% 12%",
      title: "Grooming, with love.",
      ko: "사랑으로 돌보는 미용",
      lead: "Book a groomer for your dog or cat in a few taps — calm hands, gentle tools and 30-minute slots.",
      actions: [
        { label: "Book grooming", to: "/book", color: "primary" },
        { label: "Shop now", to: "/products", color: "secondary" },
      ],
    },
    {
      key: "shop",
      image: "cat",
      widths: [960, 1920],
      alt: "A tabby cat with one blue and one green eye lying on its side on a carpet, looking up at the camera",
      position: "70% 33%",
      shade: "left",
      title: "Everything your pet needs",
      ko: "우리 아이에게 필요한 모든 것",
      lead: `Food, snacks, toys and care products for dogs and cats — free delivery from ${formatKRW(FREE_DELIVERY_MIN)}.`,
      actions: [{ label: "Shop now", to: "/products", color: "primary" }],
    },
    {
      key: "reminders",
      image: "dog-cat",
      widths: [960, 1920],
      alt: "A grey Weimaraner and a black-and-white cat resting side by side on a carpet",
      position: "60% 40%",
      title: "Reminders that care",
      ko: "잊지 않도록 챙겨드려요",
      lead: `We remind you ${VACCINE_DUE_DAYS} days before a vaccine is due and the day before every grooming visit.`,
      actions: authMember
        ? [{ label: "My pets", to: "/pets", color: "primary" }]
        : [{ label: "Sign up", onClick: onSignupClick, color: "primary" }],
    },
  ];

  // Sichqoncha ustida yoki fokus ichida bo'lsa pauza; ikkalasi ham ketganda davom etadi.
  const syncAutoplay = () => {
    if (!swiper || reduced || swiper.destroyed) return;
    if (hovered.current || focused.current || document.hidden) swiper.autoplay.stop();
    else swiper.autoplay.start();
  };

  // Brauzer tab'i yashirilganda slayder ham to'xtaydi, qaytganda davom etadi.
  useEffect(() => {
    if (!swiper || reduced) return;
    document.addEventListener("visibilitychange", syncAutoplay);
    return () => document.removeEventListener("visibilitychange", syncAutoplay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [swiper, reduced]);

  const renderAction = (action: HeroAction) =>
    action.to ? (
      <Button key={action.label} component={Link} to={action.to} variant="contained" size="large" color={action.color}>
        {action.label}
      </Button>
    ) : (
      <Button key={action.label} onClick={action.onClick} variant="contained" size="large" color={action.color}>
        {action.label}
      </Button>
    );

  return (
    <section
      className="pf-hero"
      aria-roledescription="carousel"
      aria-label="Pawfect highlights"
      onMouseEnter={() => {
        hovered.current = true;
        syncAutoplay();
      }}
      onMouseLeave={() => {
        hovered.current = false;
        syncAutoplay();
      }}
      onFocus={() => {
        focused.current = true;
        syncAutoplay();
      }}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return; // fokus hero ichida qoldi
        focused.current = false;
        syncAutoplay();
      }}
    >
      <Swiper
        modules={[Autoplay, EffectFade]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        speed={reduced ? 0 : FADE_MS}
        rewind
        autoplay={reduced ? false : { delay: AUTOPLAY_MS, disableOnInteraction: false }}
        onSwiper={setSwiper}
        onSlideChange={(s: SwiperInstance) => setActive(s.activeIndex)}
        className="pf-hero-swiper"
      >
        {slides.map((slide, i) => (
          <SwiperSlide
            key={slide.key}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}`}
            aria-hidden={i !== active}
            className="pf-hero-slide"
          >
            <img
              className="pf-hero-photo"
              src={`${HERO_DIR}/${slide.image}-${slide.widths[slide.widths.length - 1]}.webp`}
              srcSet={slide.widths.map((w) => `${HERO_DIR}/${slide.image}-${w}.webp ${w}w`).join(", ")}
              sizes="100vw"
              alt={slide.alt}
              style={{ objectPosition: slide.position }}
              loading={i === 0 ? "eager" : "lazy"}
              // React 18 fetchPriority'ni tanimaydi — kichik harfli DOM atributi sifatida beramiz.
              {...(i === 0 ? { fetchpriority: "high" } : {})}
            />
            <div className={`pf-hero-shade${slide.shade ? ` pf-hero-shade--${slide.shade}` : ""}`} aria-hidden="true" />
            <Container className="pf-hero-inner">
              <div className="pf-hero-copy">
                {i === 0 ? (
                  <h1 className="pf-hero-title">{slide.title}</h1>
                ) : (
                  <h2 className="pf-hero-title">{slide.title}</h2>
                )}
                <p className="pf-hero-ko" lang="ko">
                  {slide.ko}
                </p>
                <p className="pf-hero-lead">{slide.lead}</p>
                <div className="pf-hero-actions">{slide.actions.map(renderAction)}</div>
              </div>
            </Container>
          </SwiperSlide>
        ))}
      </Swiper>

      <Container className="pf-hero-controls-wrap">
        <div className="pf-hero-controls">
          <IconButton className="pf-hero-arrow" aria-label="Previous slide" onClick={() => swiper?.slidePrev()}>
            <ChevronLeft />
          </IconButton>
          <div className="pf-hero-dots">
            {slides.map((slide, i) => (
              <button
                key={slide.key}
                type="button"
                className={`pf-hero-dot${i === active ? " is-active" : ""}`}
                aria-label={`Show slide ${i + 1}: ${slide.title}`}
                aria-current={i === active ? "true" : undefined}
                onClick={() => swiper?.slideTo(i)}
              />
            ))}
          </div>
          <IconButton className="pf-hero-arrow" aria-label="Next slide" onClick={() => swiper?.slideNext()}>
            <ChevronRight />
          </IconButton>
        </div>
      </Container>
    </section>
  );
}
