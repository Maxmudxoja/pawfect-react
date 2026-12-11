// GROOMING SERVICES: /service/all dan 4 ta xizmat. Nom koreyscha + inglizcha, "from ₩" eng arzon o'lcham narxi,
// davomiylik oralig'i; "Book" -> /book?serviceId=... (xizmat oldindan tanlanadi).
import React, { CSSProperties } from "react";
import { Button, Skeleton } from "@mui/material";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import HomeSection, { SectionMessage } from "./HomeSection";
import { retrieveServices } from "./selector";
import { LoadStatus } from "../../../lib/types/common";
import { Service } from "../../../lib/types/service";
import {
  formatKRW,
  formatMinutes,
  servicePriceRange,
  splitServiceName,
} from "../../../lib/format";

const servicesRetriever = createSelector(retrieveServices, (services) => ({ services }));

const SKELETON_COUNT = 4;

export default function ServicesSection({ status }: { status: LoadStatus }) {
  const { services } = useSelector(servicesRetriever);
  const shown = services.slice(0, 4);

  return (
    <HomeSection
      id="services"
      koTitle="미용 서비스"
      title="Grooming services"
      subtitle="Prices depend on your pet's size. Every visit is booked in 30-minute slots."
      linkTo="/services"
      linkLabel="All services"
    >
      {status === "loading" ? (
        <div className="pf-grid pf-grid--4">
          {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
            <div className="pf-card pf-service-card" key={i}>
              <Skeleton variant="text" width="40%" />
              <Skeleton variant="text" width="80%" height={32} />
              <Skeleton variant="text" />
              <Skeleton variant="text" width="60%" />
              <Skeleton variant="rounded" height={36} sx={{ mt: 2 }} />
            </div>
          ))}
        </div>
      ) : shown.length === 0 ? (
        <SectionMessage>
          {status === "error"
            ? "We couldn't load the services right now. Please try again later."
            : "Services will appear here soon."}
        </SectionMessage>
      ) : (
        <div className="pf-grid pf-grid--4">
          {shown.map((service: Service, i: number) => {
            const name = splitServiceName(service.serviceName);
            const range = servicePriceRange(service.servicePricing);
            return (
              <article
                className="pf-card pf-service-card pf-reveal-item"
                key={service._id}
                style={{ "--i": i } as CSSProperties}
              >
                <span className="pf-chip">{service.serviceCategory.toLowerCase()}</span>
                <h3 className="pf-card-title">{name.en}</h3>
                {name.ko && (
                  <p className="pf-service-ko" lang="ko">
                    {name.ko}
                  </p>
                )}
                {service.serviceDesc && (
                  <p className="pf-card-text pf-muted">{service.serviceDesc}</p>
                )}
                {range && (
                  <dl className="pf-service-meta">
                    <div>
                      <dt className="pf-sr-only">Price</dt>
                      <dd className="pf-service-price">from {formatKRW(range.minPrice)}</dd>
                    </div>
                    <div>
                      <dt className="pf-sr-only">Duration</dt>
                      <dd className="pf-muted">
                        {range.minMinutes === range.maxMinutes
                          ? formatMinutes(range.minMinutes)
                          : `${formatMinutes(range.minMinutes)} – ${formatMinutes(range.maxMinutes)}`}
                      </dd>
                    </div>
                  </dl>
                )}
                <Button
                  component={Link}
                  to={`/book?serviceId=${encodeURIComponent(service._id)}`}
                  variant="contained"
                  color="secondary"
                  fullWidth
                  aria-label={`Book ${name.en}`}
                  sx={{ mt: "auto" }}
                >
                  Book
                </Button>
              </article>
            );
          })}
        </div>
      )}
    </HomeSection>
  );
}
