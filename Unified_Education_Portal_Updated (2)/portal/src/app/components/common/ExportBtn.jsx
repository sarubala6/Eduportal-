import {
  Download
} from "lucide-react";

export function ExportBtn({ navigate }) {
  return <button onClick={() => navigate("export-pdf")} className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
      <Download size={14} /> Export PDF
    </button>;
}
