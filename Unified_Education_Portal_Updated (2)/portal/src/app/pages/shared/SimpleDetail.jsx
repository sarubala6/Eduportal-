import {
  ArrowLeft
} from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";

export function SimpleDetail({ title, subtitle, goBack, fields, badge }) {
  return <div style={{ fontFamily: "Inter, sans-serif" }}>
      <button onClick={goBack} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors"><ArrowLeft size={14} /> Back</button>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 max-w-3xl">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900" style={{ fontFamily: "Lexend, sans-serif" }}>{title}</h2>
            <p className="text-slate-500 text-sm mt-1">{subtitle}</p>
          </div>
          {badge && <Badge text={badge} />}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {fields.map(([l, v]) => {
            const isWide = String(v).length > 50 || l.toLowerCase().includes("description") || l.toLowerCase().includes("skills");
            return (
              <div key={l} className={`bg-slate-50 rounded-xl p-3.5 border border-slate-100 ${isWide ? "md:col-span-2" : ""}`}>
                <div className="text-xs font-semibold text-slate-500">{l}</div>
                <div className="text-sm font-medium text-slate-900 mt-1 leading-relaxed">{v}</div>
              </div>
            );
          })}
        </div>
        <button onClick={goBack} className="px-6 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors flex items-center gap-2"><ArrowLeft size={14} /> Back</button>
      </div>
    </div>;
}
