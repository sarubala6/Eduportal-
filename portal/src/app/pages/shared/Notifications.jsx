import { useState, useEffect } from "react";
import { Bell, CheckCircle2 } from "lucide-react";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { notificationService } from "../../../api/notificationService.js";

export function Notifications({ goBack, navigate }) {
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNotifications = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await notificationService.getNotifications();
      const list = Array.isArray(data) ? data : data?.notifications || [];
      setNotifs(list);
    } catch (err) {
      console.error("Failed to load notifications:", err);
      setError("Failed to load notifications from MySQL database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifs(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  };

  if (loading && notifs.length === 0) return <LoadingSpinner message="Loading notifications from MySQL..." />;
  if (error && notifs.length === 0) return <ErrorState message={error} onRetry={fetchNotifications} />;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="Notifications"
        breadcrumb={[{ label: "Home" }, { label: "Notifications" }]}
        navigate={navigate}
        action={
          notifs.some(n => !n.isRead) ? (
            <button
              onClick={handleMarkAllRead}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold flex items-center gap-1.5 transition-colors"
            >
              <CheckCircle2 size={13} className="text-teal-700" />
              Mark All as Read
            </button>
          ) : null
        }
      />
      <SectionCard title={`All Notifications (${notifs.length})`}>
        {notifs.length > 0 ? (
          notifs.map((n, i) => (
            <div
              key={n.id || i}
              onClick={() => navigate("notification-details", n)}
              className={`px-5 py-4 border-b border-slate-100 last:border-0 cursor-pointer hover:bg-slate-50 transition-colors flex items-start gap-3.5 ${
                !n.isRead ? "bg-teal-50/40" : ""
              }`}
            >
              <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${!n.isRead ? "bg-teal-700" : "bg-slate-200"}`} />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div className={`text-sm ${!n.isRead ? "font-bold text-slate-900" : "font-medium text-slate-700"}`}>
                    {n.title}
                  </div>
                  <span className="text-xs text-slate-400">{n.timestamp || n.created_at || "Recent"}</span>
                </div>
                {n.message && (
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2">
                    {n.message}
                  </p>
                )}
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[11px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md border border-slate-200/60">
                    {n.type || "Academic"}
                  </span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="p-8 text-center">
            <EmptyState title="No Notifications" description="You are all caught up! There are no new notifications at this time." />
          </div>
        )}
      </SectionCard>
    </div>
  );
}
