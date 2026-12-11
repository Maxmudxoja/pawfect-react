// HOME SECTION: bosh sahifa bo'limining umumiy qobig'i — sarlavha, ixtiyoriy "hammasi" havolasi va kontent.
// Kartochkalar ekranga kirganda suzib chiqadi (useReveal + css/home.css .pf-reveal).
import React, { ReactNode } from "react";
import { Container } from "@mui/material";
import { Link } from "react-router-dom";
import useReveal from "../../hooks/useReveal";

interface HomeSectionProps {
  id: string;
  title: string;
  koTitle?: string; // koreyscha kichik sarlavha
  subtitle?: string;
  linkTo?: string;
  linkLabel?: string;
  tone?: "plain" | "cream"; // cream = ajratilgan fon
  children: ReactNode;
}

export default function HomeSection(props: HomeSectionProps) {
  const { id, title, koTitle, subtitle, linkTo, linkLabel, tone = "plain", children } = props;
  const { ref, visible } = useReveal<HTMLElement>();

  return (
    <section
      ref={ref}
      className={`pf-section pf-section--${tone} pf-reveal${visible ? " is-visible" : ""}`}
      aria-labelledby={`${id}-title`}
    >
      <Container>
        <div className="pf-section-head">
          <div>
            {koTitle && (
              <p className="pf-section-ko" lang="ko">
                {koTitle}
              </p>
            )}
            <h2 id={`${id}-title`} className="pf-section-title">
              {title}
            </h2>
            {subtitle && <p className="pf-section-sub pf-muted">{subtitle}</p>}
          </div>
          {linkTo && linkLabel && (
            <Link to={linkTo} className="pf-section-link">
              {linkLabel} →
            </Link>
          )}
        </div>
        {children}
      </Container>
    </section>
  );
}

// Bo'sh yoki xato holat uchun yumshoq xabar.
export function SectionMessage({ children }: { children: ReactNode }) {
  return <p className="pf-section-empty pf-muted">{children}</p>;
}
