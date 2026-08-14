import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabase";

interface NotificationRow {
  [key: string]: unknown;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  link: string | null;
  createdAt: string | null;
}

function getString(
  row: NotificationRow,
  keys: string[],
  fallback = ""
): string {
  for (const key of keys) {
    const value = row[key];

    if (typeof value === "string" && value.trim()) {
      return value;
    }
  }

  return fallback;
}

function getBoolean(
  row: NotificationRow,
  keys: string[],
  fallback = false
): boolean {
  for (const key of keys) {
    const value = row[key];

    if (typeof value === "boolean") {
      return value;
    }
  }

  return fallback;
}

function normalizeNotification(row: NotificationRow): NotificationItem {
  return {
    id: getString(row, ["id"], crypto.randomUUID()),

    title: getString(
      row,
      ["title", "notification_title", "name"],
      "Notification"
    ),

    message: getString(
      row,
      ["message", "body", "description", "content"],
      "You have a new notification."
    ),

    isRead: getBoolean(
      row,
      ["is_read", "read", "read_status"],
      false
    ),

    link:
      getString(
        row,
        ["link", "url", "action_url", "redirect_url"],
        ""
      ) || null,

    createdAt:
      getString(
        row,
        ["created_at", "updated_at", "timestamp"],
        ""
      ) || null,
  };
}

function formatTime(dateString: string | null): string {
  if (!dateString) return "Recently";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  const now = Date.now();
  const difference = now - date.getTime();

  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (difference < minute) {
    return "Just now";
  }

  if (difference < hour) {
    return `${Math.floor(difference / minute)}m ago`;
  }

  if (difference < day) {
    return `${Math.floor(difference / hour)}h ago`;
  }

  if (difference < 7 * day) {
    return `${Math.floor(difference / day)}d ago`;
  }

  return date.toLocaleDateString();
}

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  async function loadNotifications() {
    setLoading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setNotifications([]);
        return;
      }

      const { data, error } = await supabase
        .from("notifications")
        .select("*");

      if (error) {
        console.error("NOTIFICATIONS LOAD ERROR:", error);
        return;
      }

      const normalized = ((data ?? []) as NotificationRow[])
        .map(normalizeNotification)
        .sort((a, b) => {
          if (!a.createdAt) return 1;
          if (!b.createdAt) return -1;

          return (
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
          );
        });

      setNotifications(normalized);
    } catch (error) {
      console.error("NOTIFICATIONS ERROR:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();

    const channel = supabase
      .channel("hireflow-notifications")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
        },
        () => {
          loadNotifications();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  async function markAsRead(notification: NotificationItem) {
    if (notification.isRead) return;

    const possibleReadColumns = ["is_read", "read"];

    let updated = false;

    for (const column of possibleReadColumns) {
      const { error } = await supabase
        .from("notifications")
        .update({
          [column]: true,
        })
        .eq("id", notification.id);

      if (!error) {
        updated = true;
        break;
      }
    }

    setNotifications((current) =>
      current.map((item) =>
        item.id === notification.id
          ? { ...item, isRead: true }
          : item
      )
    );

    if (!updated) {
      console.warn(
        "Could not update notification read status. Check the notifications table schema/RLS."
      );
    }
  }

  async function markAllAsRead() {
    const unread = notifications.filter(
      (notification) => !notification.isRead
    );

    if (unread.length === 0) return;

    for (const notification of unread) {
      await markAsRead(notification);
    }
  }

  function NotificationContent({
    notification,
  }: {
    notification: NotificationItem;
  }) {
    return (
      <div
        className={`group relative flex gap-3 border-b border-white/5 px-4 py-4 transition ${
          notification.isRead
            ? "bg-transparent"
            : "bg-white/[0.035]"
        } hover:bg-white/[0.07]`}
        onClick={() => markAsRead(notification)}
      >
        {!notification.isRead && (
          <span className="absolute left-1.5 top-5 h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
        )}

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-lg">
          🔔
        </div>

        <div className="min-w-0 flex-1">
          <p
            className={`text-sm ${
              notification.isRead
                ? "font-medium text-white/75"
                : "font-semibold text-white"
            }`}
          >
            {notification.title}
          </p>

          <p className="mt-1 text-xs leading-5 text-white/55">
            {notification.message}
          </p>

          <p className="mt-2 text-[10px] uppercase tracking-wider text-white/30">
            {formatTime(notification.createdAt)}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative z-[100]"
    >
      {/* Bell Button */}
      <button
        type="button"
        onClick={() => {
          setOpen((value) => !value);

          if (!open) {
            loadNotifications();
          }
        }}
        aria-label="Notifications"
        aria-expanded={open}
        className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-xl text-white/80 backdrop-blur-xl transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-white"
      >
        <span>🔔</span>

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex min-w-[20px] h-5 items-center justify-center rounded-full border-2 border-[#080b18] bg-gradient-to-r from-pink-500 to-purple-500 px-1 text-[10px] font-bold text-white shadow-lg">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 top-[calc(100%+12px)] w-[360px] max-w-[calc(100vw-32px)] overflow-hidden rounded-2xl border border-white/10 bg-[#0b1020]/95 shadow-2xl shadow-black/50 backdrop-blur-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
            <div>
              <h3 className="text-sm font-bold text-white">
                Notifications
              </h3>

              <p className="mt-0.5 text-xs text-white/40">
                {unreadCount > 0
                  ? `${unreadCount} unread notification${
                      unreadCount === 1 ? "" : "s"
                    }`
                  : "You're all caught up"}
              </p>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="text-xs font-medium text-cyan-400 transition hover:text-cyan-300"
              >
                Mark all read
              </button>
            )}
          </div>

          {/* Notifications */}
          <div className="max-h-[420px] overflow-y-auto">
            {loading && notifications.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-white/10 border-t-cyan-400" />

                <p className="text-xs text-white/40">
                  Loading notifications...
                </p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-2xl">
                  🔔
                </div>

                <p className="text-sm font-semibold text-white/80">
                  No notifications
                </p>

                <p className="mt-1 text-xs text-white/40">
                  We'll let you know when something important happens.
                </p>
              </div>
            ) : (
              notifications.map((notification) => {
                if (notification.link) {
                  return (
                    <Link
                      key={notification.id}
                      to={notification.link}
                      onClick={() => {
                        markAsRead(notification);
                        setOpen(false);
                      }}
                      className="block"
                    >
                      <NotificationContent
                        notification={notification}
                      />
                    </Link>
                  );
                }

                return (
                  <NotificationContent
                    key={notification.id}
                    notification={notification}
                  />
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-white/10 px-4 py-3">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
              }}
              className="w-full rounded-xl border border-white/10 bg-white/[0.03] py-2.5 text-xs font-medium text-white/60 transition hover:bg-white/[0.06] hover:text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}