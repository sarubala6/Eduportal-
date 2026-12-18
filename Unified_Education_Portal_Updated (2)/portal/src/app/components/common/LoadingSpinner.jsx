import { Loader2 } from "lucide-react";

export function LoadingSpinner({ message = "Loading data from server..." }) {
  return (
    <div className="min-h-[300px] w-full flex flex-col items-center justify-center p-8 bg-slate-50/50 rounded-2xl border border-slate-100">
      <Loader2 className="w-8 h-8 text-teal-600 animate-spin mb-3" />
      <p className="text-sm font-medium text-slate-600 animate-pulse">{message}</p>
    </div>
  );
}
