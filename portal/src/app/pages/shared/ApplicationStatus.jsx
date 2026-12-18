import {
  CheckCircle,
  ArrowLeft
} from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";

export function ApplicationStatus({ goBack }) {
  return <div style={{ fontFamily: "Inter, sans-serif" }}>
      <button onClick={goBack} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors"><ArrowLeft size={14} /> Back</button>
      <h2 className="text-xl font-bold text-slate-900 mb-6" style={{ fontFamily: "Lexend, sans-serif" }}>Application Status</h2>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 max-w-xl">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h3 className="font-bold text-slate-900">Infosys — Data Analyst Intern</h3>
            <p className="text-sm text-slate-500 mt-0.5">Applied: Jun 22, 2026 · Ref: INT-2026-00098</p>
          </div>
          <Badge text="In Progress" />
        </div>
        <div className="space-y-4">
          {[
    { step: "Application Submitted", date: "Jun 22, 2026", done: true },
    { step: "Application Reviewed", date: "Jun 25, 2026", done: true },
    { step: "Shortlisted for Assessment", date: "Jun 28, 2026", done: true },
    { step: "Online Assessment Scheduled", date: "Jul 5, 2026", done: false },
    { step: "Interview Round", date: "TBD", done: false },
    { step: "Final Decision", date: "TBD", done: false }
  ].map((s, i) => <div key={i} className="flex items-center gap-4">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 border-2 ${s.done ? "bg-emerald-100 border-emerald-500" : "bg-white border-slate-200"}`}>
                {s.done && <CheckCircle size={13} className="text-emerald-600" />}
              </div>
              <div>
                <div className={`text-sm font-medium ${s.done ? "text-slate-900" : "text-slate-400"}`}>{s.step}</div>
                <div className="text-xs text-slate-400">{s.date}</div>
              </div>
            </div>)}
        </div>
      </div>
    </div>;
}
