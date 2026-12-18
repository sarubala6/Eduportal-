import {
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { NAVY } from "../../data/mockData.jsx";
import { NAV_ADMIN, NAV_FACULTY, NAV_STUDENT } from "../../data/navConfig.jsx";

export function Sidebar({ navigate, currentPage, role, collapsed, onToggle }) {
  const items = role === "student" ? NAV_STUDENT : role === "faculty" ? NAV_FACULTY : NAV_ADMIN;
  return <aside className="flex flex-col flex-shrink-0 transition-all duration-300 overflow-hidden" style={{ width: collapsed ? 72 : 260, background: NAVY }}>
      <div className="flex items-center justify-end p-3 border-b border-white/10 flex-shrink-0">
        <button onClick={onToggle} className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition-colors" title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5">
        {items.map((item) => {
    const active = currentPage === item.id;
    return <button
      key={item.id}
      onClick={() => navigate(item.id)}
      title={collapsed ? item.label : void 0}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left ${active ? "bg-white text-teal-950 font-semibold shadow-sm" : "text-teal-100 hover:bg-white/10 hover:text-white"}`}
    >
              <item.icon size={17} className="flex-shrink-0" />
              {!collapsed && <span className="text-sm truncate">{item.label}</span>}
            </button>;
  })}
      </nav>
      {!collapsed && <div className="p-4 border-t border-white/10 flex-shrink-0">
          <div className="text-xs text-teal-300 text-center">Academic Year 2025–26</div>
        </div>}
    </aside>;
}
