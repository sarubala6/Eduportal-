import { useState, useRef } from "react";
import {
  Upload,
  FileText,
  CheckCircle,
  ArrowLeft,
  X,
  FileCheck
} from "lucide-react";
import { NAVY } from "../../data/mockData.jsx";

export function UploadResume({ goBack }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [uploaded, setUploaded] = useState(false);
  const fileInputRef = useRef(null);

  const handleFile = (file) => {
    setError("");
    if (!file) return;

    const validTypes = ["application/pdf", "image/jpeg", "image/png"];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(pdf|jpg|jpeg|png)$/i)) {
      setError("Invalid file format. Please upload a PDF, JPG, or PNG document.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size exceeds 5 MB. Please select a smaller file.");
      return;
    }

    setSelectedFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = () => {
    if (!selectedFile) {
      setError("Please select or drop a resume file first.");
      return;
    }
    setUploaded(true);
  };

  return (
    <div className="flex items-center justify-center min-h-full py-8" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8 max-w-lg w-full">
        <button
          onClick={goBack}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors font-medium"
        >
          <ArrowLeft size={14} /> Back
        </button>

        <h2 className="text-xl font-bold text-slate-900 mb-1" style={{ fontFamily: "Lexend, sans-serif" }}>
          Upload Resume
        </h2>
        <p className="text-slate-500 text-sm mb-6">
          Upload your latest resume for placement and internship applications.
        </p>

        {!uploaded ? (
          <>
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
            />

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer mb-5 ${
                dragging
                  ? "border-teal-600 bg-teal-50/80 scale-[1.01]"
                  : selectedFile
                  ? "border-emerald-400 bg-emerald-50/30"
                  : "border-slate-300 hover:border-teal-500 hover:bg-teal-50/30"
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-200 flex items-center justify-center mx-auto mb-3 text-teal-950">
                {selectedFile ? <FileCheck size={24} className="text-emerald-600" /> : <FileText size={24} />}
              </div>

              {selectedFile ? (
                <div>
                  <div className="text-sm font-bold text-slate-900 mb-1">{selectedFile.name}</div>
                  <div className="text-xs text-emerald-700 font-medium">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB · File Ready for Upload
                  </div>
                </div>
              ) : (
                <div>
                  <div className="text-sm font-semibold text-slate-800 mb-1">
                    Click to Upload or Drag & Drop
                  </div>
                  <div className="text-xs text-slate-400">
                    PDF, JPG, PNG accepted · Maximum file size: 5 MB
                  </div>
                </div>
              )}
            </div>

            {selectedFile && (
              <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 mb-5">
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <FileText size={16} className="text-teal-950 flex-shrink-0" />
                  <span className="text-xs font-semibold text-slate-800 truncate">{selectedFile.name}</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedFile(null);
                  }}
                  className="text-slate-400 hover:text-rose-500 p-1 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {error && (
              <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 p-3 rounded-xl mb-5 font-medium">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={handleSubmit}
                className="flex-1 py-3 rounded-xl text-white font-semibold text-sm hover:opacity-90 flex items-center justify-center gap-2 transition-all"
                style={{ background: NAVY }}
              >
                <Upload size={14} /> Upload Resume
              </button>
              <button
                onClick={goBack}
                className="px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </>
        ) : (
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={32} className="text-emerald-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1" style={{ fontFamily: "Lexend, sans-serif" }}>
              Resume Uploaded Successfully!
            </h3>
            <p className="text-slate-500 text-sm mb-6">
              <span className="font-semibold text-slate-700">{selectedFile?.name || "Resume.pdf"}</span> has been uploaded to your student profile.
            </p>
            <button
              onClick={goBack}
              className="px-8 py-3 rounded-xl text-white font-semibold text-sm hover:opacity-90 transition-all"
              style={{ background: NAVY }}
            >
              Go Back
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
