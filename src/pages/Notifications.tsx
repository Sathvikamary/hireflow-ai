import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type Notification,
} from "../lib/notifications";

function Notifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState<
    Notification[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    try {
      setLoading(true);
      setError("");

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        navigate("/login");
        return;
      }

      const data = await getNotifications(user.id);

      setNotifications(data);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load notifications."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleMarkAsRead(
    notification: Notification
  ) {
    try {
      if (!notification.is_read) {
        await markNotificationAsRead(notification.id);

        setNotifications((current) =>
          current.map((item) =>
            item.id === notification.id
              ? {
                  ...item,
                  is_read: true,
                }
              : item
          )
        );
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function handleMarkAllAsRead() {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        navigate("/login");
        return;
      }

      await markAllNotificationsAsRead(user.id);

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          is_read: true,
        }))
      );
    } catch (err) {
      console.error(err);
    }
  }

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
  ).length;

  return (
    <div className="min-h-screen bg-[#020617] text-white">

      <header className="border-b border-slate-800 bg-[#081225]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">

          <Link
            to="/candidate"
            className="text-2xl font-bold tracking-tight"
          >
            HireFlow{" "}
            <span className="text-blue-500">
              AI
            </span>
          </Link>

          <Link
            to="/candidate"
            className="text-sm text-slate-400 transition hover:text-white"
          >
            ← Dashboard
          </Link>

        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-12">

        <div className="mb-8 flex items-end justify-between">

          <div>
            <div className="mb-3 text-sm font-medium text-blue-400">
              H I R E F L O W&nbsp;&nbsp; A I
            </div>

            <h1 className="text-4xl font-bold tracking-tight">
              Notifications
            </h1>

            <p className="mt-3 text-slate-400">
              Stay updated with your recruitment journey.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-blue-500 hover:text-white"
            >
              Mark all as read
            </button>
          )}

        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-slate-800 bg-[#081225] p-12 text-center">

            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-slate-700 border-t-blue-500" />

            <p className="text-slate-400">
              Loading notifications...
            </p>

          </div>
        ) : notifications.length === 0 ? (

          <div className="rounded-2xl border border-slate-800 bg-[#081225] p-16 text-center">

            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-3xl">
              🔔
            </div>

            <h2 className="text-xl font-semibold">
              You're all caught up
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              New recruitment updates will appear here.
            </p>

          </div>

        ) : (

          <div className="space-y-3">

            {notifications.map((notification) => (

              <button
                key={notification.id}
                onClick={() =>
                  handleMarkAsRead(notification)
                }
                className={`group w-full rounded-2xl border p-5 text-left transition-all duration-300 hover:-translate-y-0.5 ${
                  notification.is_read
                    ? "border-slate-800 bg-[#081225]"
                    : "border-blue-500/30 bg-blue-500/[0.06] shadow-lg shadow-blue-950/20"
                }`}
              >

                <div className="flex items-start gap-4">

                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl ${
                      notification.is_read
                        ? "bg-slate-800"
                        : "bg-blue-500/10"
                    }`}
                  >
                    🔔
                  </div>

                  <div className="min-w-0 flex-1">

                    <div className="flex items-start justify-between gap-4">

                      <div>

                        <h3 className="font-semibold text-white">
                          {notification.title}
                        </h3>

                        <p className="mt-1 text-sm leading-6 text-slate-400">
                          {notification.message}
                        </p>

                      </div>

                      {!notification.is_read && (
                        <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-blue-500" />
                      )}

                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                      {new Date(
                        notification.created_at
                      ).toLocaleString()}
                    </p>

                  </div>

                </div>

              </button>

            ))}

          </div>
        )}

      </main>
    </div>
  );
}

export default Notifications;