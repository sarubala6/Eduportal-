export function Th({ cols }) {
  return <thead>
      <tr className="border-b border-slate-200 bg-slate-50/80">
        {cols.map((c) => <th key={c} className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide py-3 px-4">{c}</th>)}
      </tr>
    </thead>;
}
