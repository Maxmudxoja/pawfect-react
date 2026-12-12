// HELP PAGE (/help, login shart emas): FAQ (accordion), salon ma'lumoti va salon qoidalari.
// Salon telefoni / manzili — GET /member/shop, ish vaqti — groomer jadvallaridan (lib/help.ts salonHours).
// FAQ va qoidalardagi raqamlar backend konstantalaridan (lib/data/faq.ts, terms.ts).
// Ma'lumot faqat shu sahifa uchun — shuning uchun Redux emas, komponent ichida.
import React, { useEffect, useState } from "react";
import { Accordion, AccordionDetails, AccordionSummary, Button, Container, Skeleton } from "@mui/material";
import ExpandMore from "@mui/icons-material/ExpandMore";
import PhoneOutlined from "@mui/icons-material/PhoneOutlined";
import PlaceOutlined from "@mui/icons-material/PlaceOutlined";
import ScheduleOutlined from "@mui/icons-material/ScheduleOutlined";
import { Link } from "react-router-dom";
import MemberService from "../../services/MemberService";
import GroomerService from "../../services/GroomerService";
import { Member } from "../../../lib/types/member";
import { HoursRow, salonHours } from "../../../lib/help";
import { formatPhone } from "../../../lib/profile";
import { FAQ_SECTIONS } from "../../../lib/data/faq";
import { SALON_RULES } from "../../../lib/data/terms";
import "../../../css/help.css";

interface SalonInfo {
  shop: Member | null; //     null = yuklab bo'lmadi
  hours: HoursRow[] | null;
}

export default function HelpPage() {
  const [salon, setSalon] = useState<SalonInfo | null>(null);
  const [expanded, setExpanded] = useState<string | false>(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      new MemberService().getShop().catch(() => null),
      new GroomerService()
        .getGroomers()
        .then(salonHours)
        .catch(() => null),
    ]).then(([shop, hours]) => {
      if (!cancelled) setSalon({ shop, hours });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const phone = salon?.shop?.memberPhone ? formatPhone(salon.shop.memberPhone) : null;

  return (
    <div className="pf-page pf-help">
      <Container>
        <header className="pf-page-head">
          <p className="pf-page-ko" lang="ko">
            고객센터
          </p>
          <h1 className="pf-page-title">Help &amp; FAQ</h1>
          <p className="pf-page-sub pf-muted">Answers about booking, prices, reminders and the shop. Times are in Korea time (KST).</p>
        </header>

        <div className="pf-help-layout">
          <div className="pf-help-main">
            {FAQ_SECTIONS.map((section) => (
              <section key={section.id} className="pf-help-section" aria-labelledby={`faq-${section.id}`}>
                <h2 id={`faq-${section.id}`} className="pf-help-section-title">
                  {section.title}
                </h2>
                {section.items.map((item) => {
                  const panel = `${section.id}-${item.id}`;
                  return (
                    <Accordion
                      key={panel}
                      disableGutters
                      elevation={0}
                      className="pf-faq"
                      expanded={expanded === panel}
                      onChange={(_, open) => setExpanded(open ? panel : false)}
                    >
                      <AccordionSummary
                        expandIcon={<ExpandMore />}
                        id={`faq-${panel}-header`}
                        aria-controls={`faq-${panel}-content`}
                      >
                        <h3 className="pf-faq-question">{item.question}</h3>
                      </AccordionSummary>
                      <AccordionDetails className="pf-faq-answer">
                        {item.answer.map((paragraph, i) => (
                          <p key={i}>{paragraph}</p>
                        ))}
                      </AccordionDetails>
                    </Accordion>
                  );
                })}
              </section>
            ))}
          </div>

          <aside className="pf-help-side" aria-label="Salon information">
            <section className="pf-card pf-help-salon" aria-labelledby="salon-title">
              <h2 id="salon-title" className="pf-help-card-title">
                Visit the salon
              </h2>
              {!salon ? (
                <>
                  <Skeleton variant="text" />
                  <Skeleton variant="text" width="70%" />
                  <Skeleton variant="rectangular" height={96} sx={{ mt: 1, borderRadius: 2 }} />
                </>
              ) : (
                <ul className="pf-help-contacts">
                  {phone && (
                    <li>
                      <PhoneOutlined fontSize="small" aria-hidden="true" />
                      <span>
                        <span className="pf-sr-only">Phone: </span>
                        <a href={`tel:${phone.replace(/-/g, "")}`}>{phone}</a>
                      </span>
                    </li>
                  )}
                  {salon.shop?.memberAddress && (
                    <li>
                      <PlaceOutlined fontSize="small" aria-hidden="true" />
                      <span>
                        <span className="pf-sr-only">Address: </span>
                        {salon.shop.memberAddress}
                      </span>
                    </li>
                  )}
                  <li>
                    <ScheduleOutlined fontSize="small" aria-hidden="true" />
                    {salon.hours ? (
                      <table className="pf-help-hours">
                        <caption className="pf-sr-only">Opening hours (KST)</caption>
                        <tbody>
                          {salon.hours.map((row) => (
                            <tr key={row.days} className={row.hours === "Closed" ? "is-closed" : undefined}>
                              <th scope="row">{row.days}</th>
                              <td>{row.hours}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <span className="pf-muted">Opening hours are unavailable right now.</span>
                    )}
                  </li>
                </ul>
              )}
              {salon?.shop?.memberDesc && <p className="pf-muted pf-help-desc">{salon.shop.memberDesc}</p>}
              <Button variant="contained" component={Link} to="/book" fullWidth>
                Book grooming
              </Button>
            </section>

            <section className="pf-card pf-help-rules" aria-labelledby="rules-title">
              <h2 id="rules-title" className="pf-help-card-title">
                Salon rules
              </h2>
              <ol>
                {SALON_RULES.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ol>
            </section>
          </aside>
        </div>
      </Container>
    </div>
  );
}
