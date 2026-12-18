import { NAVY } from "../../data/mockData.jsx";

export function NavyBtn({ label, icon: Icon, onClick }) {
  return <button onClick={onClick} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors hover:opacity-90" style={{ background: NAVY }}>
      {Icon && <Icon size={14} />} {label}
    </button>;
}
