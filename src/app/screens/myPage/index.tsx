// MY PAGE (/my-page, faqat login): profilni tahrirlash (chapda) + ballar, statistika, tezkor havolalar va Logout (o'ngda).
// Member ma'lumoti — global authMember (GET /member/detail); saqlangach POST /member/update javobi bilan yangilanadi.
// Statistika faqat shu sahifa uchun (vaqtinchalik ko'rinish) — shuning uchun Redux emas, komponent ichida.
import React from "react";
import { Container, Skeleton } from "@mui/material";
import LoginRequired from "../../components/loginRequired";
import ProfileForm from "./ProfileForm";
import ProfileSidebar from "./ProfileSidebar";
import { useGlobals } from "../../hooks/useGlobals";
import "../../../css/profile.css";

interface MyPageProps {
  onLoginClick: () => void;
  onSignupClick: () => void;
  onLogout: () => void;
}

export default function MyPage({ onLoginClick, onSignupClick, onLogout }: MyPageProps) {
  const { authMember, authChecked } = useGlobals();

  if (!authChecked)
    return (
      <div className="pf-page" aria-busy="true">
        <Container>
          <Skeleton variant="text" width={200} height={48} />
          <Skeleton variant="rectangular" height={420} sx={{ mt: 3, borderRadius: 4 }} />
        </Container>
      </div>
    );
  if (!authMember)
    return (
      <LoginRequired
        title="Log in to see your profile"
        message="Your profile, points and shortcuts live here."
        onLoginClick={onLoginClick}
        onSignupClick={onSignupClick}
      />
    );

  return (
    <div className="pf-page pf-profile">
      <Container>
        <header className="pf-page-head">
          <p className="pf-page-ko" lang="ko">
            마이페이지
          </p>
          <h1 className="pf-page-title">My page</h1>
          <p className="pf-page-sub pf-muted">Hi, {authMember.memberNick}! Update your details or jump to your pets and bookings.</p>
        </header>

        <div className="pf-profile-layout">
          <ProfileForm member={authMember} />
          <ProfileSidebar member={authMember} onLogout={onLogout} />
        </div>
      </Container>
    </div>
  );
}
