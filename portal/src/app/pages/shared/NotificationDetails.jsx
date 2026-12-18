import {
  Bell,
  ArrowLeft
} from "lucide-react";
import { NAVY } from "../../data/themeConfig.js";

export function NotificationDetails({ goBack, notification, navigate }) {
  const notif = notification || {
    title: "Mid-Term Exam Schedule Released",
    type: "Academic",
    timestamp: "2 hours ago",
    message: "The Mid-Term examination schedule has been officially published. All students are requested to check their individual subject timings and exam halls.",
    details: "Exams are scheduled from July 12 to July 22, 2026. Students must carry their hall ticket and valid institution ID card."
  };

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <button onClick={goBack} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors">
        <ArrowLeft size={14} /> Back
      </button>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 max-w-3xl">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center border border-teal-200">
            <Bell size={17} className="text-teal-950" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{notif.type || "Notification"}</div>
            <div className="text-xs text-slate-400">{notif.timestamp || notif.created_at || "Recent"}</div>
          </div>
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-4" style={{ fontFamily: "Lexend, sans-serif" }}>
          {notif.title}
        </h2>
        <p className="text-slate-600 text-sm leading-relaxed mb-4">
          {notif.message || notif.description || "Official academic notification from the university portal administration."}
        </p>
        {notif.details && (
          <p className="text-slate-600 text-sm leading-relaxed mb-7">
            {notif.details}
          </p>
        )}
        <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
          <button
            onClick={() => navigate ? navigate("student-exams") : goBack()}
            className="px-6 py-2.5 rounded-xl text-white font-semibold text-sm hover:opacity-90 transition-opacity shadow-sm"
            style={{ background: NAVY }}
          >
            View Related Module
          </button>
          <button
            onClick={goBack}
            className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors"
          >
            Back to Notifications
          </button>
        </div>
      </div>
    </div>
  );
}
