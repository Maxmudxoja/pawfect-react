// WHY PAWFECT: uchta afzallik (statik matn).
import React, { CSSProperties, ReactNode } from "react";
import AssignmentOutlined from "@mui/icons-material/AssignmentOutlined";
import EventAvailableOutlined from "@mui/icons-material/EventAvailableOutlined";
import NotificationsActiveOutlined from "@mui/icons-material/NotificationsActiveOutlined";
import HomeSection from "./HomeSection";

const POINTS: { icon: ReactNode; title: string; text: string }[] = [
  {
    icon: <AssignmentOutlined />,
    title: "Pet care cards",
    text: "Breed, size, allergies and vaccinations in one card. After each visit our groomers add care notes for next time.",
  },
  {
    icon: <EventAvailableOutlined />,
    title: "Easy online booking",
    text: "Choose a service, your pet and a time. Free 30-minute slots are shown in Korea time — no phone calls needed.",
  },
  {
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
