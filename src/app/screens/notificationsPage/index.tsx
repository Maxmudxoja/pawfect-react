// NOTIFICATIONS PAGE (/notifications, faqat login): All / Unread tab'lari, sahifalash, "Mark all as read".
// Tab va sahifa URL'da (?tab=unread&page=2). Total yo'q — sahifa to'liq kelsa "Next" yoqiladi (Burak usuli).
// Bildirishnoma bosilsa o'qilgan bo'ladi va bog'langan sahifaga (pet, bronlar) o'tiladi.
import React, { useEffect, useMemo, useState } from "react";
import { Button, Container, Skeleton, Tab, Tabs } from "@mui/material";
import DoneAll from "@mui/icons-material/DoneAll";
import { useHistory, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { createSelector } from "reselect";
import LoginRequired from "../../components/loginRequired";
import NotificationIcon from "../../components/notifications/NotificationIcon";
import NotificationService from "../../services/NotificationService";
import { useGlobals } from "../../hooks/useGlobals";
import { useOpenNotification, useUnreadCount } from "../../hooks/useNotifications";
import { setNotifications } from "./slice";
import { retrieveNotifications } from "./selector";
import { Notification } from "../../../lib/types/notification";
import { LoadStatus } from "../../../lib/types/common";
import { getErrorMessage, toast } from "../../../lib/feedback";
import { formatDateTime } from "../../../lib/format";
import {
  NOTIFICATIONS_PAGE_SIZE,
  NotificationsQuery,
  NotificationsTab,
  buildNotificationsQuery,
  notificationLink,
  notificationText,
  parseNotificationsQuery,
  relativeTime,
  unreadBadge,
} from "../../../lib/notifications";

/** REDUX SLICE & SELECTOR */
const actionDispatch = (dispatch: Dispatch) => ({
  setNotifications: (data: Notification[]) => dispatch(setNotifications(data)),
});
const notificationsRetriever = createSelector(retrieveNotifications, (notifications) => ({ notifications }));

const TABS: { key: NotificationsTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
];

interface NotificationsPageProps {
  onLoginClick: () => void;
  onSignupClick: () => void;
}

export default function NotificationsPage({ onLoginClick, onSignupClick }: NotificationsPageProps) {
  const { authMember, authChecked } = useGlobals();

  if (!authChecked) return <NotificationsSkeleton />;
  if (!authMember)
    return (
      <LoginRequired
        title="Log in to see your notifications"
        message="Vaccine and booking reminders are sent to your account."
        onLoginClick={onLoginClick}
        onSignupClick={onSignupClick}
      />
    );
  return <NotificationsList memberId={authMember._id} />;
}

function NotificationsList({ memberId }: { memberId: string }) {
  const history = useHistory();
  const location = useLocation();
  const { notificationBuilder, setNotificationBuilder } = useGlobals();
  const { setNotifications } = actionDispatch(useDispatch());
  const { notifications } = useSelector(notificationsRetriever);
  const unread = useUnreadCount();
  const openNotification = useOpenNotification();
  const query = useMemo(() => parseNotificationsQuery(location.search), [location.search]);
  const queryKey = buildNotificationsQuery(query);

  const [status, setStatus] = useState<LoadStatus>("loading");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [marking, setMarking] = useState(false);

  const go = (next: NotificationsQuery) => {
    const search = buildNotificationsQuery(next);
    if (search !== location.search) history.push({ pathname: "/notifications", search });
  };

  useEffect(() => {
    let cancelled = false;
    const { tab, page } = parseNotificationsQuery(queryKey);
    new NotificationService()
      .getMyNotifications({
        page,
        limit: NOTIFICATIONS_PAGE_SIZE,
        ...(tab === "unread" ? { isRead: false } : {}),
      })
      .then((data) => {
        if (cancelled) return;
        setNotifications(data);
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
    // notificationBuilder: biror joyda o'qilgan deb belgilansa ro'yxat yangilanadi (skeleton'siz).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey, reloadKey, notificationBuilder, memberId]);

  // Tab yoki sahifa almashganda skeleton ko'rsatamiz (o'qildi signalida esa ro'yxat joyida yangilanadi).
  useEffect(() => {
    setStatus("loading");
  }, [queryKey, reloadKey]);

  /** HANDLERS */
  const handleMarkAll = async () => {
    setMarking(true);
    try {
      const modified = await new NotificationService().markAllAsRead();
      toast.success(modified ? "All notifications marked as read" : "Nothing new to mark");
      setNotificationBuilder(new Date());
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setMarking(false);
    }
  };

  const hasPrev = query.page > 1;
  const hasNext = status === "ready" && notifications.length === NOTIFICATIONS_PAGE_SIZE;

  return (
    <div className="pf-page pf-notices">
      <Container maxWidth="md">
        <header className="pf-page-head pf-page-head--row">
          <div>
            <p className="pf-page-ko" lang="ko">
              알림
            </p>
            <h1 className="pf-page-title">Notifications</h1>
            <p className="pf-page-sub pf-muted">Vaccine and booking reminders. Times are in Korea time (KST).</p>
          </div>
          <Button variant="outlined" startIcon={<DoneAll />} onClick={handleMarkAll} disabled={marking || unread === 0}>
            Mark all as read
          </Button>
        </header>

        <Tabs
          value={query.tab}
          onChange={(_, value: NotificationsTab) => go({ tab: value, page: 1 })}
          aria-label="Notification filter"
          className="pf-tabs"
        >
          {TABS.map((tab) => (
            <Tab
              key={tab.key}
              value={tab.key}
              label={tab.key === "unread" && unread > 0 ? `Unread (${unreadBadge(unread)})` : tab.label}
              id={`notices-tab-${tab.key}`}
              aria-controls="notices-panel"
            />
          ))}
        </Tabs>

        <section
          id="notices-panel"
          role="tabpanel"
          aria-labelledby={`notices-tab-${query.tab}`}
          aria-busy={status === "loading"}
        >
          {status === "loading" && <NoticeListSkeleton />}

          {status === "error" && (
            <div className="pf-empty">
              <p className="pf-empty-title">Couldn't load notifications</p>
              <p className="pf-muted">{error}</p>
              <Button variant="contained" onClick={() => setReloadKey((k) => k + 1)}>
                Try again
              </Button>
            </div>
          )}

          {status === "ready" && notifications.length === 0 && (
            <div className="pf-empty">
              <p className="pf-empty-title">
                {hasPrev ? "No more notifications" : query.tab === "unread" ? "You're all caught up" : "No notifications yet"}
              </p>
              {hasPrev ? (
                <Button variant="contained" onClick={() => go({ ...query, page: 1 })}>
                  Back to first page
                </Button>
              ) : (
                <p className="pf-muted">
                  We'll remind you here about upcoming vaccinations and the day before each grooming booking.
                </p>
              )}
            </div>
          )}

          {status === "ready" && notifications.length > 0 && (
            <ul className="pf-notice-list">
              {notifications.map((n) => {
                const text = notificationText(n);
                const linked = Boolean(notificationLink(n));
                return (
                  <li key={n._id}>
                    <button
                      type="button"
                      className={`pf-notice-item${n.isRead ? "" : " is-unread"}`}
                      onClick={() => openNotification(n)}
                      disabled={n.isRead && !linked}
                    >
                      <NotificationIcon type={n.notificationType} />
                      <span className="pf-notice-text">
                        <span className="pf-notice-title">
                          {text.title}
                          {!n.isRead && <span className="pf-sr-only"> (unread)</span>}
                        </span>
                        <span className="pf-notice-body">{text.body}</span>
                        <time className="pf-notice-time" dateTime={n.createdAt} title={`${formatDateTime(n.createdAt)} KST`}>
                          {relativeTime(n.createdAt)}
                        </time>
                      </span>
                      {!n.isRead && <span className="pf-notice-dot" aria-hidden="true" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {(hasPrev || hasNext) && status !== "loading" && (
            <nav className="pf-pager" aria-label="Pagination">
              <Button variant="outlined" disabled={!hasPrev} onClick={() => go({ ...query, page: query.page - 1 })}>
                ← Previous
              </Button>
              <span className="pf-pager-page">Page {query.page}</span>
              <Button variant="outlined" disabled={!hasNext} onClick={() => go({ ...query, page: query.page + 1 })}>
                Next →
              </Button>
            </nav>
          )}
        </section>
      </Container>
    </div>
  );
}

function NoticeListSkeleton() {
  return (
    <ul className="pf-notice-list">
      {[0, 1, 2].map((i) => (
        <li key={i} className="pf-notice-item">
          <Skeleton variant="circular" width={36} height={36} />
          <span className="pf-notice-text">
            <Skeleton variant="text" width="35%" />
            <Skeleton variant="text" width="80%" />
          </span>
        </li>
      ))}
    </ul>
  );
}

function NotificationsSkeleton() {
  return (
    <div className="pf-page pf-notices" aria-busy="true">
      <Container maxWidth="md">
        <Skeleton variant="text" width={220} height={48} />
        <Skeleton variant="rectangular" height={48} sx={{ my: 3, borderRadius: 2 }} />
        <NoticeListSkeleton />
      </Container>
    </div>
  );
}
