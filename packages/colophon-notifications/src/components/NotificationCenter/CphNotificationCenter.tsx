import { CphButton, CphCountBadge, CphSheet } from "@nickrobison/colophon";
import { Bell, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button, GridList, GridListItem } from "react-aria-components";

import {
  clearNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  useCphNotifications,
  type CphNotification,
} from "../../store/notificationStore";

export interface CphNotificationCenterProps {
  /** Content rendered above the history list inside the pane. */
  children?: ReactNode;
}

/** Bell trigger with unread count plus the slide-over notification pane. */
export function CphNotificationCenter({ children }: Readonly<CphNotificationCenterProps>) {
  const [open, setOpen] = useState(false);
  const notifications = useCphNotifications();
  const unread = notifications.filter((notification) => !notification.read).length;

  return (
    <>
      <Button
        aria-expanded={open}
        aria-label={`Notifications, ${unread} unread`}
        className="cph-icon-button"
        onPress={() => {
          setOpen((current) => !current);
        }}
      >
        <Bell size={17} aria-hidden />
        <CphCountBadge count={unread} />
      </Button>
      <CphSheet isOpen={open} onOpenChange={setOpen}>
        <div className="cph-notification-pane">
          <header className="cph-notification-pane__header">
            <div>
              <span className="cph-notification-pane__eyebrow">Activity ledger</span>
              <h2>Notifications</h2>
            </div>
            <Button
              aria-label="Close notifications"
              className="cph-icon-button"
              onPress={() => {
                setOpen(false);
              }}
            >
              <X size={18} aria-hidden />
            </Button>
          </header>
          {children}
          <div className="cph-notification-history-heading">
            <span>
              History <strong>{notifications.length}</strong>
            </span>
            <div>
              <CphButton
                variant="text"
                isDisabled={unread === 0}
                onPress={() => {
                  markAllNotificationsRead();
                }}
              >
                Mark all read
              </CphButton>
              <CphButton
                variant="text"
                onPress={() => {
                  clearNotifications();
                }}
              >
                Clear
              </CphButton>
            </div>
          </div>
          <GridList
            aria-label="Notification history"
            className="cph-notification-history"
            items={notifications}
            selectionMode="none"
            renderEmptyState={() => (
              <div className="cph-notification-empty">
                <strong>The ledger is clear.</strong>
                <p>New activity will be kept here for later review.</p>
              </div>
            )}
          >
            {(notification) => (
              <GridListItem
                id={notification.id}
                textValue={notification.title}
                className="cph-notification-list-item"
              >
                <NotificationItem notification={notification} />
              </GridListItem>
            )}
          </GridList>
        </div>
      </CphSheet>
    </>
  );
}

interface NotificationItemProps {
  readonly notification: CphNotification;
}

function NotificationItem({ notification }: Readonly<NotificationItemProps>) {
  return (
    <article
      className={`cph-notification-item cph-notification-item--${notification.tone} ${
        notification.read ? "" : "cph-notification-item--unread"
      }`}
    >
      <span className="cph-notification-item__mark" />
      <div>
        <span className="cph-notification-item__meta">
          {notification.time} · {notification.tone}
        </span>
        <strong>{notification.title}</strong>
        {notification.message !== undefined ? <p>{notification.message}</p> : null}
      </div>
      {!notification.read ? (
        <Button
          aria-label={`Mark ${notification.title} as read`}
          className="cph-icon-button"
          onPress={() => {
            markNotificationRead(notification.id);
          }}
        />
      ) : null}
    </article>
  );
}
