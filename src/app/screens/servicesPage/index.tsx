// SERVICES PAGE (/services, login shart emas): barcha xizmatlar — har birida o'lchamlar bo'yicha narx va davomiylik
// jadvali (Small / Medium / Large) va "Book" (/book?serviceId=... — xizmat oldindan tanlanadi).
import React, { CSSProperties, useEffect, useState } from "react";
import { Button, Container, Skeleton } from "@mui/material";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { createSelector } from "reselect";
import ServiceService from "../../services/ServiceService";
import { setServices } from "./slice";
import { retrieveServices } from "./selector";
import { Service } from "../../../lib/types/service";
import { LoadStatus } from "../../../lib/types/common";
import { PetSize } from "../../../lib/enums/pet_enum";
import { ServiceCategory } from "../../../lib/enums/service_enum";
import { formatKRW, formatMinutes, splitServiceName } from "../../../lib/format";
import { getErrorMessage } from "../../../lib/feedback";
import { SIZE_HINTS, SIZE_LABELS } from "../../../lib/pets";
import { sizeOption } from "../../../lib/booking";
import "../../../css/booking.css";

/** REDUX SLICE & SELECTOR */
const actionDispatch = (dispatch: Dispatch) => ({
  setServices: (data: Service[]) => dispatch(setServices(data)),
});
const servicesRetriever = createSelector(retrieveServices, (services) => ({ services }));

const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  [ServiceCategory.GROOMING]: "Grooming",
  [ServiceCategory.BATH]: "Bath",
  [ServiceCategory.CARE]: "Care",
};

export default function ServicesPage() {
  const { setServices } = actionDispatch(useDispatch());
  const { services } = useSelector(servicesRetriever);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    new ServiceService()
      .getServices()
      .then((data) => {
        if (cancelled) return;
        setServices(data);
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
  }, [reloadKey]);

  return (
    <div className="pf-page pf-services">
      <Container>
        <header className="pf-page-head pf-page-head--row">
          <div>
            <p className="pf-page-ko" lang="ko">
              미용 서비스
            </p>
            <h1 className="pf-page-title">Grooming services</h1>
            <p className="pf-page-sub pf-muted">
              Price and time depend on your pet's size. All times are in Korea time (KST).
            </p>
          </div>
          <Button variant="contained" component={Link} to="/book">
            Book grooming
          </Button>
        </header>

        {status === "loading" && (
          <div className="pf-grid pf-service-grid">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="pf-card">
                <Skeleton variant="text" width="30%" />
                <Skeleton variant="text" width="60%" height={34} />
                <Skeleton variant="rectangular" height={120} sx={{ mt: 2, borderRadius: 2 }} />
              </div>
            ))}
          </div>
        )}

        {status === "error" && (
          <div className="pf-empty">
            <p className="pf-empty-title">Couldn't load services</p>
            <p className="pf-muted">{error}</p>
            <Button variant="contained" onClick={() => setReloadKey((k) => k + 1)}>
              Try again
            </Button>
          </div>
        )}

        {status === "ready" && services.length === 0 && (
          <div className="pf-empty">
            <p className="pf-empty-title">No services available right now</p>
            <p className="pf-muted">Please check back soon.</p>
          </div>
        )}

        {status === "ready" && services.length > 0 && (
          <ul className="pf-grid pf-service-grid" aria-label="Services">
            {services.map((service, index) => {
              const name = splitServiceName(service.serviceName);
              const titleId = `service-${service._id}`;
              return (
                <li key={service._id} className="pf-card pf-service-item" style={{ "--i": index } as CSSProperties}>
                  <span className="pf-chip">{CATEGORY_LABELS[service.serviceCategory] ?? service.serviceCategory}</span>
                  <h2 id={titleId} className="pf-service-item-title">
                    {name.en}
                  </h2>
                  {name.ko && (
                    <p className="pf-service-item-ko" lang="ko">
                      {name.ko}
                    </p>
                  )}
                  {service.serviceDesc && <p className="pf-muted pf-service-item-desc">{service.serviceDesc}</p>}

                  <table className="pf-price-table" aria-labelledby={titleId}>
                    <thead>
                      <tr>
                        <th scope="col">Size</th>
                        <th scope="col">Price</th>
                        <th scope="col">Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.values(PetSize).map((size) => {
                        const option = sizeOption(service, size);
                        return (
                          <tr key={size}>
                            <th scope="row">
                              {SIZE_LABELS[size]}
                              <span className="pf-price-table-hint">{SIZE_HINTS[size]}</span>
                            </th>
                            <td>{option ? formatKRW(option.price) : "—"}</td>
                            <td>{option ? formatMinutes(option.durationMin) : "—"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  <Button
                    variant="contained"
                    component={Link}
                    to={`/book?serviceId=${encodeURIComponent(service._id)}`}
                    aria-label={`Book ${name.en}`}
                    className="pf-service-item-book"
                  >
                    Book
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </Container>
    </div>
  );
}
