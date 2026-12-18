import { Inbox } from "lucide-react";

export function EmptyState({ title = "No Data Found", description = "There are no records returned from the server for this query." }) {
  return (
    <div className="min-h-[220px] w-full flex flex-col items-center justify-center p-8 bg-slate-50/60 rounded-2xl border border-dashed border-slate-200 text-center">
      <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
        <Inbox size={22} />
      </div>
      <h4 className="text-sm font-bold text-slate-800 mb-1">{title}</h4>
      <p className="text-xs text-slate-500 max-w-sm">{description}</p>
    </div>
  );
}
