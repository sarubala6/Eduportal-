export function SectionCard({ title, children, action }) {
  return <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <h3 className="font-semibold text-slate-900 text-sm" style={{ fontFamily: "Lexend, sans-serif" }}>{title}</h3>
        {action}
      </div>
      {children}
    </div>;
}
