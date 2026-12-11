// FEEDBACK HOST: lib/feedback.ts dagi toast va tasdiqlash so'rovlarini ko'rsatadi.
// App ichida bir marta qo'yiladi. Toast'lar navbat bilan, har biri bir necha soniya ko'rinadi.
import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Snackbar,
} from "@mui/material";
import {
  ConfirmRequest,
  ToastMessage,
  subscribeFeedback,
} from "../../../lib/feedback";

const TOAST_DURATION_MS = 3500;

export default function FeedbackHost() {
  const [queue, setQueue] = useState<ToastMessage[]>([]);
  const [current, setCurrent] = useState<ToastMessage | null>(null);
  const [open, setOpen] = useState<boolean>(false);
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null);

  useEffect(
    () =>
      subscribeFeedback(
        (toast) => setQueue((prev) => [...prev, toast]),
        (request) => setConfirm(request),
      ),
    [],
  );

  // Hozir hech narsa ko'rinmayotgan bo'lsa navbatdagi toast'ni chiqaradi.
  useEffect(() => {
    if (!current && queue.length > 0) {
      setCurrent(queue[0]);
      setQueue((prev) => prev.slice(1));
      setOpen(true);
    }
  }, [queue, current]);

  /** HANDLERS */
  const handleToastClose = (_: unknown, reason?: string) => {
    if (reason === "clickaway") return;
    setOpen(false);
  };

  const closeConfirm = (confirmed: boolean) => {
    confirm?.resolve(confirmed);
    setConfirm(null);
  };

  return (
    <>
      <Snackbar
        key={current?.id}
        open={open}
        autoHideDuration={TOAST_DURATION_MS}
        onClose={handleToastClose}
        TransitionProps={{ onExited: () => setCurrent(null) }}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleToastClose}
          severity={current?.severity ?? "info"}
          variant="filled"
          sx={{ minWidth: 280 }}
        >
          {current?.message}
        </Alert>
      </Snackbar>

      <Dialog
        open={Boolean(confirm)}
        onClose={() => closeConfirm(false)}
        aria-labelledby="confirm-dialog-title"
        aria-describedby={confirm?.message ? "confirm-dialog-text" : undefined}
      >
        <DialogTitle id="confirm-dialog-title">{confirm?.title}</DialogTitle>
        {confirm?.message && (
          <DialogContent>
            <DialogContentText id="confirm-dialog-text">
              {confirm.message}
            </DialogContentText>
          </DialogContent>
        )}
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => closeConfirm(false)} color="inherit">
            {confirm?.cancelText ?? "Cancel"}
          </Button>
          <Button
            onClick={() => closeConfirm(true)}
            variant="contained"
            autoFocus
          >
            {confirm?.confirmText ?? "Confirm"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
