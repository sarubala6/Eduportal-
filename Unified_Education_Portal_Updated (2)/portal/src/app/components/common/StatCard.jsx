export function StatCard({ label, value, sub, icon: Icon }) {
  return <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-start justify-between gap-3">
      <div>
        <div className="text-2xl font-bold text-slate-900 leading-tight" style={{ fontFamily: "Lexend, sans-serif" }}>{value}</div>
        <div className="text-sm font-medium text-slate-700 mt-0.5">{label}</div>
        {sub && <div className="text-xs text-slate-400 mt-0.5">{sub}</div>}
      </div>
      <div className="w-11 h-11 rounded-xl bg-teal-50 flex items-center justify-center flex-shrink-0">
        <Icon size={20} className="text-teal-950" />
      </div>
    </div>;
}
