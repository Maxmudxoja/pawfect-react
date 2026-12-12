// NOTIFICATION BELL: navbar'dagi qo'ng'iroqcha (faqat login bo'lganda). Belgida o'qilmaganlar soni (9 dan ko'pi "9+").
// Bosilganda oxirgi 5 ta bildirishnoma yuklanadi; bittasini bossa — o'qilgan bo'ladi va bog'langan sahifaga o'tiladi.
import React, { useState } from "react";
import { Badge, Box, Button, IconButton, Menu, MenuItem, Skeleton } from "@mui/material";
import NotificationsNone from "@mui/icons-material/NotificationsNone";
import { Link } from "react-router-dom";
import NotificationIcon from "../notifications/NotificationIcon";
import NotificationService from "../../services/NotificationService";
import { useGlobals } from "../../hooks/useGlobals";
import { useOpenNotification, useUnreadCount } from "../../hooks/useNotifications";
import { Notification } from "../../../lib/types/notification";
import { LoadStatus } from "../../../lib/types/common";
import { getErrorMessage, toast } from "../../../lib/feedback";
import { NOTIFICATION_MENU_SIZE, notificationText, relativeTime, unreadBadge } from "../../../lib/notifications";

export default function NotificationBell() {
  const { setNotificationBuilder } = useGlobals();
  const unread = useUnreadCount();
  const openNotification = useOpenNotification();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [items, setItems] = useState<Notification[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const badge = unreadBadge(unread);
  const open = Boolean(anchorEl);

  const load = () => {
    setStatus("loading");
    new NotificationService()
      .getMyNotifications({ page: 1, limit: NOTIFICATION_MENU_SIZE })
      .then((list) => {
        setItems(list);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  };

  /** HANDLERS */
  const handleOpen = (e: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(e.currentTarget);
    load();
  };
  const handleClose = () => setAnchorEl(null);

  const handleItem = (notification: Notification) => {
    handleClose();
    openNotification(notification);
  };

  const handleMarkAll = async () => {
    try {
      await new NotificationService().markAllAsRead();
      setItems((list) => list.map((n) => ({ ...n, isRead: true })));
      setNotificationBuilder(new Date());
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <IconButton
        aria-label={badge ? `Notifications, ${badge} unread` : "Notifications"}
        aria-controls={open ? "notification-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
        onClick={handleOpen}
      >
        <Badge badgeContent={badge} color="primary">
          <NotificationsNone />
        </Badge>
      </IconButton>
      <Menu
        id="notification-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        PaperProps={{ sx: { mt: 1 } }}
        MenuListProps={{ sx: { p: 0 }, "aria-label": "Notifications" }}
      >
        <Box className="pf-notice-menu">
          <Box className="pf-notice-menu-head">
            <strong>Notifications</strong>
            {unread > 0 && (
              <Button size="small" onClick={handleMarkAll}>
                Mark all as read
              </Button>
            )}
          </Box>

          {status === "loading" && (
            <Box sx={{ px: 2, py: 1.5 }}>
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} variant="text" height={44} />
              ))}
            </Box>
          )}
          {status === "error" && <p className="pf-notice-menu-empty pf-muted">Couldn't load notifications.</p>}
          {status === "ready" && items.length === 0 && (
            <p className="pf-notice-menu-empty pf-muted">You're all caught up.</p>
          )}
        </Box>

        {status === "ready" &&
          items.map((n) => {
            const text = notificationText(n);
            return (
              <MenuItem
                key={n._id}
                onClick={() => handleItem(n)}
                className={`pf-notice-row${n.isRead ? "" : " is-unread"}`}
              >
                <NotificationIcon type={n.notificationType} />
                <span className="pf-notice-text">
                  <span className="pf-notice-title">
                    {text.title}
                    {!n.isRead && <span className="pf-sr-only"> (unread)</span>}
                  </span>
                  <span className="pf-notice-body">{text.body}</span>
                  <time className="pf-notice-time" dateTime={n.createdAt}>
                    {relativeTime(n.createdAt)}
                  </time>
                </span>
                {!n.isRead && <span className="pf-notice-dot" aria-hidden="true" />}
              </MenuItem>
            );
          })}

        <Box className="pf-notice-menu-foot">
          <Button component={Link} to="/notifications" onClick={handleClose} fullWidth>
            See all
          </Button>
        </Box>
      </Menu>
    </>
  );
}
