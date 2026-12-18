export function Breadcrumb({ items, navigate }) {
  return <div className="flex items-center gap-1.5 text-sm text-slate-500 mb-2">
      {items.map((item, i) => <span key={i} className="flex items-center gap-1.5">
          {i > 0 && <span className="text-slate-300 select-none">/</span>}
          {item.page ? <button onClick={() => navigate(item.page)} className="hover:text-teal-950 transition-colors">{item.label}</button> : <span className="text-slate-800 font-medium">{item.label}</span>}
        </span>)}
    </div>;
}
