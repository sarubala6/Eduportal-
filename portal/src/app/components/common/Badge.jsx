import { BADGE_MAP } from "../../data/mockData.jsx";

export function Badge({ text }) {
  const cls = BADGE_MAP[text] ?? "bg-slate-100 text-slate-600 border-slate-200";
  return <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${cls}`}>{text}</span>;
}
