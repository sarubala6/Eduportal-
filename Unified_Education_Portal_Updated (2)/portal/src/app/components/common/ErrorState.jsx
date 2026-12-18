import { AlertCircle, RefreshCw } from "lucide-react";

export function ErrorState({ message = "Failed to load data from API server.", onRetry }) {
  return (
    <div className="min-h-[250px] w-full flex flex-col items-center justify-center p-8 bg-rose-50/50 rounded-2xl border border-rose-100 text-center">
      <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
        <AlertCircle size={24} />
      </div>
      <h4 className="text-base font-bold text-rose-900 mb-1">API Request Failed</h4>
      <p className="text-xs text-rose-700 max-w-md mb-4">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-sm transition-all"
        >
          <RefreshCw size={14} />
          Retry Request
        </button>
      )}
    </div>
  );
}
