// OUR GROOMERS: /groomer/all — avatar (bosh harf yoki rasm), ism, tavsif, ish kunlari va soatlari (KST).
import React, { CSSProperties } from "react";
import { Avatar, Skeleton } from "@mui/material";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import HomeSection, { SectionMessage } from "./HomeSection";
import { retrieveGroomers } from "./selector";
import { LoadStatus } from "../../../lib/types/common";
import { Groomer } from "../../../lib/types/service";
import { formatWorkDays } from "../../../lib/format";
import { serverApi } from "../../../lib/config";

const groomersRetriever = createSelector(retrieveGroomers, (groomers) => ({ groomers }));

export default function GroomersSection({ status }: { status: LoadStatus }) {
  const { groomers } = useSelector(groomersRetriever);

  return (
    <HomeSection
      id="groomers"
      koTitle="미용사"
      title="Our groomers"
      subtitle="Pick a favourite groomer when you book, or let us find the first free one."
      tone="cream"
    >
      {status === "loading" ? (
        <div className="pf-grid pf-grid--3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div className="pf-card pf-groomer-card" key={i}>
              <Skeleton variant="circular" width={56} height={56} />
              <div style={{ flex: 1 }}>
                <Skeleton variant="text" width="50%" height={28} />
                <Skeleton variant="text" />
                <Skeleton variant="text" width="70%" />
              </div>
            </div>
          ))}
        </div>
      ) : groomers.length === 0 ? (
        <SectionMessage>
          {status === "error"
            ? "We couldn't load our groomers right now. Please try again later."
            : "Our team will be introduced here soon."}
        </SectionMessage>
      ) : (
        <div className="pf-grid pf-grid--3">
          {groomers.map((groomer: Groomer, i: number) => (
            <article
              className="pf-card pf-groomer-card pf-reveal-item"
              key={groomer._id}
              style={{ "--i": i } as CSSProperties}
            >
              <Avatar
                src={groomer.groomerImage ? `${serverApi}/${groomer.groomerImage}` : undefined}
                alt=""
                sx={{
                  width: 56,
                  height: 56,
                  bgcolor: "secondary.main",
                  color: "secondary.contrastText",
                  fontSize: 22,
                  fontWeight: 600,
                }}
              >
                {groomer.groomerName.charAt(0).toUpperCase()}
              </Avatar>
              <div className="pf-groomer-body">
                <h3 className="pf-card-title">{groomer.groomerName}</h3>
                {groomer.groomerDesc && (
                  <p className="pf-card-text pf-muted">{groomer.groomerDesc}</p>
                )}
                <p className="pf-groomer-hours">
                  <span>{formatWorkDays(groomer.workDays)}</span>
                  <span aria-hidden="true"> · </span>
                  <span>
                    {groomer.workStart}–{groomer.workEnd}
                  </span>
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </HomeSection>
  );
}
