// TOP MEMBERS: /member/top-users — eng ko'p ballga ega userlar. Ma'lumot bo'lmasa (yoki xato) bo'lim umuman ko'rsatilmaydi.
import React, { CSSProperties } from "react";
import { Avatar, Skeleton } from "@mui/material";
import { useSelector } from "react-redux";
import HomeSection from "./HomeSection";
import { retrieveTopUsers } from "./selector";
import { LoadStatus } from "../../../lib/types/common";
import { Member } from "../../../lib/types/member";
import { serverApi } from "../../../lib/config";

export default function TopMembers({ status }: { status: LoadStatus }) {
  const topUsers = useSelector(retrieveTopUsers);

  if (status === "error" || (status === "ready" && topUsers.length === 0)) return null;

  return (
    <HomeSection
      id="top-members"
      koTitle="우수 회원"
      title="Top members"
      subtitle="Members earn a point with every paid order."
      tone="cream"
    >
      <ul className="pf-grid pf-grid--4 pf-members">
        {status === "loading"
          ? Array.from({ length: 4 }).map((_, i) => (
              <li className="pf-card pf-member-card" key={i}>
                <Skeleton variant="circular" width={64} height={64} />
                <Skeleton variant="text" width="60%" />
              </li>
            ))
          : topUsers.map((member: Member, i: number) => (
              <li
                className="pf-card pf-member-card pf-reveal-item"
                key={member._id}
                style={{ "--i": i } as CSSProperties}
              >
                <Avatar
                  src={member.memberImage ? `${serverApi}/${member.memberImage}` : undefined}
                  alt=""
                  sx={{
                    width: 64,
                    height: 64,
                    bgcolor: "secondary.main",
                    color: "secondary.contrastText",
                    fontSize: 24,
                    fontWeight: 600,
                  }}
                >
                  {member.memberNick.charAt(0).toUpperCase()}
                </Avatar>
                <strong className="pf-member-nick">{member.memberNick}</strong>
                <span className="pf-muted">
                  {member.memberPoints} {member.memberPoints === 1 ? "point" : "points"}
                </span>
              </li>
            ))}
      </ul>
    </HomeSection>
  );
}
