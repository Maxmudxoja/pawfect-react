// AUTH DIALOG: login va signup uchun bitta MUI Dialog (Burak'dagi @material-ui/core v4 Modal o'rniga).
// Muvaffaqiyatli bo'lsa server httpOnly cookie'ni o'rnatadi va { member } qaytaradi — biz faqat authMember'ni yangilaymiz.
// Xato (masalan noto'g'ri parol, band nick) dialog ichida ko'rsatiladi, dialog yopilmaydi.
import React, { FormEvent, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
} from "@mui/material";
import Close from "@mui/icons-material/Close";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Logo from "../logo";
import { Messages } from "../../../lib/config";
import { getErrorMessage, toast } from "../../../lib/feedback";
import { formatPhone, isValidPhone } from "../../../lib/profile";
import MemberService from "../../services/MemberService";
import { useGlobals } from "../../hooks/useGlobals";

export type AuthMode = "login" | "signup";

interface AuthenticationModalProps {
  mode: AuthMode | null; // null = yopiq
  onClose: () => void;
  onSwitchMode: (mode: AuthMode) => void;
}

const EMPTY_FORM = { memberNick: "", memberPhone: "", memberPassword: "" };

export default function AuthenticationModal(props: AuthenticationModalProps) {
  const { mode, onClose, onSwitchMode } = props;
  const { setAuthMember } = useGlobals();

  const [form, setForm] = useState(EMPTY_FORM);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);

  const isSignup = mode === "signup";

  // Rejim almashganda yoki dialog ochilganda xato va parol ko'rinishi tozalanadi.
  useEffect(() => {
    setError("");
    setShowPassword(false);
  }, [mode]);

  /** HANDLERS */
  const changeHandler = (field: keyof typeof EMPTY_FORM) => (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const closeHandler = () => {
    if (submitting) return;
    setForm(EMPTY_FORM);
    onClose();
  };

  const submitHandler = async (e: FormEvent) => {
    e.preventDefault();
    const memberNick = form.memberNick.trim();
    const memberPhone = form.memberPhone.trim();
    const { memberPassword } = form;

    if (!memberNick || !memberPassword || (isSignup && !memberPhone)) {
      setError(Messages.error3);
      return;
    }
    if (isSignup && !isValidPhone(memberPhone)) {
      setError("Use a Korean phone number like 010-1234-5678.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      const service = new MemberService();
      const member = isSignup
        ? await service.signup({ memberNick, memberPhone, memberPassword })
        : await service.login({ memberNick, memberPassword });

      setAuthMember(member);
      setForm(EMPTY_FORM);
      onClose();
      toast.success(isSignup ? `Welcome to Pawfect, ${member.memberNick}!` : `Welcome back, ${member.memberNick}!`);
    } catch (err) {
      console.log(err);
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={Boolean(mode)}
      onClose={closeHandler}
      aria-labelledby="auth-dialog-title"
      fullWidth
      maxWidth="xs"
    >
      <IconButton
        onClick={closeHandler}
        aria-label="Close"
        sx={{ position: "absolute", right: 8, top: 8 }}
      >
        <Close />
      </IconButton>
      <DialogContent sx={{ px: { xs: 3, sm: 4 }, pt: 4, pb: 3 }}>
        <Box sx={{ display: "flex", justifyContent: "center", mb: 1.5 }}>
          <Logo size={40} wordmark={false} />
        </Box>
        <h2 id="auth-dialog-title" className="pf-auth-title">
          {isSignup ? "Create your account" : "Log in to Pawfect"}
        </h2>
        <p className="pf-auth-sub pf-muted">
          {isSignup
            ? "Shop for your pet and book grooming in a few taps."
            : "Welcome back! Your pets are waiting."}
        </p>

        <Stack component="form" spacing={2} onSubmit={submitHandler} noValidate>
          {error && (
            <Alert severity="error" role="alert">
              {error}
            </Alert>
          )}
          <TextField
            label="Nickname"
            value={form.memberNick}
            onChange={changeHandler("memberNick")}
            autoComplete="username"
            required
            autoFocus
            fullWidth
          />
          {isSignup && (
            <TextField
              label="Phone number"
              value={form.memberPhone}
              onChange={(e) => setForm((prev) => ({ ...prev, memberPhone: formatPhone(e.target.value) }))}
              autoComplete="tel"
              inputMode="tel"
              placeholder="010-1234-5678"
              required
              fullWidth
            />
          )}
          <TextField
            label="Password"
            type={showPassword ? "text" : "password"}
            value={form.memberPassword}
            onChange={changeHandler("memberPassword")}
            autoComplete={isSignup ? "new-password" : "current-password"}
            required
            fullWidth
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <Button type="submit" variant="contained" size="large" disabled={submitting}>
            {isSignup ? "Sign up" : "Log in"}
          </Button>
        </Stack>

        <p className="pf-auth-switch pf-muted">
          {isSignup ? "Already have an account? " : "New to Pawfect? "}
          <button
            type="button"
            className="pf-link-button"
            onClick={() => onSwitchMode(isSignup ? "login" : "signup")}
          >
            {isSignup ? "Log in" : "Create an account"}
          </button>
        </p>
      </DialogContent>
    </Dialog>
  );
}
