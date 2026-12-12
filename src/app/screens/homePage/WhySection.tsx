// WHY PAWFECT: uchta afzallik — har kartada kichik foto (public/hero/why-*.webp, 480/800 px, lazy) va matn.
import React, { CSSProperties, ReactNode } from "react";
import AssignmentOutlined from "@mui/icons-material/AssignmentOutlined";
import EventAvailableOutlined from "@mui/icons-material/EventAvailableOutlined";
import NotificationsActiveOutlined from "@mui/icons-material/NotificationsActiveOutlined";
import HomeSection from "./HomeSection";

const PHOTO_DIR = `${process.env.PUBLIC_URL}/hero`;

interface WhyPoint {
  icon: ReactNode;
  title: string;
  text: string;
  photo: string; //    public/hero/<photo>-{480,800}.webp
  alt: string;
  position: string; // object-position: hayvon yuzi kadrda qolsin
}

const POINTS: WhyPoint[] = [
  {
    photo: "why-care",
    alt: "A tabby-and-white cat curled up asleep in a soft brown armchair",
    position: "50% 30%",
    icon: <AssignmentOutlined />,
    title: "Pet care cards",
    text: "Breed, size, allergies and vaccinations in one card. After each visit our groomers add care notes for next time.",
  },
  {
    photo: "why-booking",
    alt: "A family kneeling on the grass, washing a happy golden retriever",
    position: "55% 45%",
    icon: <EventAvailableOutlined />,
    title: "Easy online booking",
    text: "Choose a service, your pet and a time. Free 30-minute slots are shown in Korea time — no phone calls needed.",
  },
  {
    photo: "why-reminders",
    alt: "Warm sepia close-up of a small fluffy dog looking up with its tongue out",
    position: "50% 50%", // WebP o'zi 16:10 kadr (ko'zgu: it kadr ichiga qaraydi)
    icon: <NotificationsActiveOutlined />,
    title: "Reminders for vaccines and visits",
    text: "We remind you the day before your grooming and a week before a vaccine is due.",
  },
];

export default function WhySection() {
  return (
    <HomeSection id="why" koTitle="왜 Pawfect?" title="Why Pawfect">
      <div className="pf-grid pf-grid--3">
        {POINTS.map((point, i) => (
          <article
            className="pf-card pf-why-card pf-reveal-item"
            key={point.title}
            style={{ "--i": i } as CSSProperties}
          >
            <img
              className="pf-why-photo"
              src={`${PHOTO_DIR}/${point.photo}-800.webp`}
              srcSet={`${PHOTO_DIR}/${point.photo}-480.webp 480w, ${PHOTO_DIR}/${point.photo}-800.webp 800w`}
              sizes="(max-width: 899px) 100vw, 400px"
              alt={point.alt}
              style={{ objectPosition: point.position }}
              loading="lazy"
              decoding="async"
              width={800}
              height={500}
            />
            <span className="pf-why-icon" aria-hidden="true">
              {point.icon}
            </span>
            <h3 className="pf-card-title">{point.title}</h3>
            <p className="pf-card-text pf-muted">{point.text}</p>
          </article>
        ))}
      </div>
    </HomeSection>
  );
}
