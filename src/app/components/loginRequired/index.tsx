// LOGIN REQUIRED: login talab qiladigan sahifa ochilganda (masalan bosh sahifadagi "Book grooming" dan) —
// boshqa sahifaga otib yubormasdan, shu yerning o'zida login oynasini ochish taklifi. Login bo'lgach sahifa o'zi ochiladi.
import React from "react";
import { Button, Container } from "@mui/material";

interface LoginRequiredProps {
  title: string;
  message: string;
  onLoginClick: () => void;
  onSignupClick?: () => void;
}

export default function LoginRequired({ title, message, onLoginClick, onSignupClick }: LoginRequiredProps) {
  return (
    <div className="pf-page">
      <Container maxWidth="sm">
        <div className="pf-empty pf-login-required">
          <h1 className="pf-empty-title">{title}</h1>
          <p className="pf-muted">{message}</p>
          <div className="pf-login-required-actions">
            <Button variant="contained" onClick={onLoginClick}>
              Log in
            </Button>
            {onSignupClick && (
              <Button variant="outlined" onClick={onSignupClick}>
                Create an account
              </Button>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
