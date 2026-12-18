import { useEffect } from "react";
import {
  CheckCircle,
  X
} from "lucide-react";

export function Toast({ message, onClose }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [message]);
  if (!message) return null;
  return <div className="fixed bottom-6 right-6 z-[100] flex items-center gap-3 bg-slate-900 text-white pl-4 pr-3 py-3.5 rounded-2xl shadow-2xl max-w-sm animate-in" style={{ fontFamily: "Inter, sans-serif" }}>
      <CheckCircle size={17} className="text-emerald-400 flex-shrink-0" />
      <span className="text-sm font-medium flex-1">{message}</span>
      <button onClick={onClose} className="text-slate-400 hover:text-white flex-shrink-0"><X size={14} /></button>
    </div>;
}
