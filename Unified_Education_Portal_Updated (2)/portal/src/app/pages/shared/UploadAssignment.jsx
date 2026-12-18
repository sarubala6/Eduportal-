import { useState, useRef, useEffect } from "react";
import {
  Upload,
  CheckCircle,
  ArrowLeft,
  AlertCircle,
  FileText,
  X,
  BookOpen
} from "lucide-react";
import { NAVY } from "../../data/themeConfig.js";
import { studentService } from "../../../api/studentService.js";
import { assignmentService } from "../../../api/assignmentService.js";

export function UploadAssignment({ assignment, goBack, onSubmitted, navigate, role }) {
  const [availableAssignments, setAvailableAssignments] = useState([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(assignment?.id || "");
  const [loadingAssignments, setLoadingAssignments] = useState(!assignment);
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const handleBackToAssignments = () => {
    if (typeof navigate === "function") {
      const activeRole = (localStorage.getItem("role") || role || "student").toLowerCase();
      const targetPage = activeRole === "faculty" ? "faculty-assignments" : "student-assignments";
      navigate(targetPage);
    } else if (typeof goBack === "function") {
      goBack();
    }
  };

  // Fetch assignments if not pre-provided or to allow switching
  useEffect(() => {
    studentService.getAssignments()
      .then((data) => {
        if (Array.isArray(data)) {
          setAvailableAssignments(data);
          if (!selectedAssignmentId && data.length > 0) {
            const firstPending = data.find(a => (a.status || "").toLowerCase() === "pending") || data[0];
            setSelectedAssignmentId(firstPending.id);
          }
        }
      })
      .catch((err) => {
        console.error("Failed to load assignments list:", err);
      })
      .finally(() => setLoadingAssignments(false));
  }, []);

  const activeAssignment = availableAssignments.find(a => a.id === selectedAssignmentId) || assignment || {
    id: selectedAssignmentId || "A001",
    title: "Binary Search Tree Implementation",
    subject: "Data Structures",
    due: "Upcoming",
    status: "Pending"
  };

  const handleFileSelect = (selectedFile) => {
    setError("");
    if (!selectedFile) return;

    if (selectedFile.type !== "application/pdf" && !selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files (.pdf) are supported!");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File size exceeds the 10 MB limit.");
      return;
    }

    setFile(selectedFile);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleUploadSubmit = async () => {
    if (!file) {
      setError("Please select or drop a valid PDF file to upload.");
      return;
    }

    const targetId = selectedAssignmentId || activeAssignment.id;
    if (!targetId) {
      setError("Please select the target assignment to submit for.");
      return;
    }

    setUploading(true);
    setError("");

    try {
      // Build real multipart FormData payload
      const formData = new FormData();
      formData.append("file", file, file.name);
      formData.append("assignmentId", targetId);

      const result = await assignmentService.submitAssignmentFile(targetId, formData);
      setSubmissionResult(result);
      setDone(true);
      if (onSubmitted) {
        onSubmitted();
      }
    } catch (err) {
      console.error("Upload submission error:", err);
      const errMsg = err.response?.data?.error || err.message || "Failed to upload assignment to MySQL database.";
      setError(errMsg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-full py-8" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-10 max-w-lg w-full">
        <button
          onClick={handleBackToAssignments}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-7 transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} /> Back to Assignments
        </button>

        <h2 className="text-xl font-bold text-slate-900 mb-1" style={{ fontFamily: "Lexend, sans-serif" }}>
          Upload Assignment
        </h2>
        <p className="text-slate-500 text-sm mb-6">
          Submit your work as a PDF document for evaluation and grading.
        </p>

        {!done ? (
          <>
            {/* Target Assignment Selector */}
            <div className="mb-5">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <BookOpen size={14} className="text-teal-900" />
                Select Target Assignment
              </label>
              {availableAssignments.length > 0 ? (
                <select
                  value={selectedAssignmentId}
                  onChange={(e) => setSelectedAssignmentId(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-500 bg-white font-medium text-slate-800"
                >
                  {availableAssignments.map((a) => (
                    <option key={a.id} value={a.id}>
                      [{a.id}] {a.subject} — {a.title} ({a.status})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="p-3 bg-slate-50 rounded-xl text-xs font-medium text-slate-700 border border-slate-200">
                  {activeAssignment.subject} — {activeAssignment.title} (ID: {activeAssignment.id})
                </div>
              )}
              <div className="text-[11px] text-slate-500 mt-1 flex justify-between">
                <span>Due: {activeAssignment.dueDate || activeAssignment.due || "Jul 10, 2026"}</span>
                <span className="font-semibold text-slate-700">Current Status: {activeAssignment.status || "Pending"}</span>
              </div>
            </div>

            {/* Hidden File Input */}
            <input
              type="file"
              ref={fileInputRef}
              accept=".pdf,application/pdf"
              onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])}
              className="hidden"
            />

            {/* Drag & Drop Zone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer mb-5 ${
                isDragging
                  ? "border-teal-500 bg-teal-50 shadow-inner"
                  : file
                  ? "border-emerald-300 bg-emerald-50/50"
                  : "border-slate-300 hover:border-teal-400 hover:bg-teal-50/40"
              }`}
            >
              {!file ? (
                <>
                  <Upload size={40} className={`mx-auto mb-3 ${isDragging ? "text-teal-600 animate-bounce" : "text-slate-400"}`} />
                  <div className="text-sm font-semibold text-slate-800 mb-1">
                    {isDragging ? "Drop PDF file here!" : "Click to Upload or Drag & Drop"}
                  </div>
                  <div className="text-xs text-slate-500">PDF files only · Maximum file size: 10 MB</div>
                </>
              ) : (
                <div className="flex items-center justify-between p-2">
                  <div className="flex items-center gap-3 text-left">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                      <FileText size={20} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900 truncate max-w-[220px]">{file.name}</div>
                      <div className="text-xs text-slate-500">{(file.size / (1024 * 1024)).toFixed(2)} MB · Ready for MySQL upload</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFile(null);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-700 mb-5 flex items-center gap-2">
                <AlertCircle size={14} className="text-rose-500 flex-shrink-0" />
                <span className="flex-1">{error}</span>
                <button
                  type="button"
                  onClick={handleUploadSubmit}
                  className="px-2.5 py-1 bg-rose-600 text-white rounded text-[11px] font-semibold hover:bg-rose-700"
                >
                  Retry
                </button>
              </div>
            )}

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 mb-5 flex items-center gap-2">
              <AlertCircle size={14} className="flex-shrink-0" />
              <span>Only authentic PDF documents accepted. File will be permanently saved to disk and recorded in MySQL.</span>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleUploadSubmit}
                disabled={uploading || !file}
                className="flex-1 py-3.5 rounded-xl text-white font-semibold text-sm hover:opacity-90 flex items-center justify-center gap-2 transition-opacity shadow-md disabled:opacity-50"
                style={{ background: NAVY }}
              >
                <Upload size={16} />
                {uploading ? "Saving to MySQL & Disk..." : "Submit Assignment"}
              </button>
              <button
                type="button"
                onClick={handleBackToAssignments}
                className="px-6 py-3.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </>
        ) : (
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={32} className="text-emerald-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1" style={{ fontFamily: "Lexend, sans-serif" }}>
              Assignment Submitted Successfully!
            </h3>
            <p className="text-slate-600 text-sm mb-4">
              Your file <span className="font-semibold text-slate-900">{file?.name || "assignment.pdf"}</span> has been safely stored and recorded in MySQL.
            </p>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-left text-xs text-slate-600 space-y-1.5 mb-6">
              <div className="flex justify-between">
                <span className="text-slate-400">Assignment:</span>
                <span className="font-semibold text-slate-800">{activeAssignment.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Submission ID:</span>
                <span className="font-mono text-slate-800">{submissionResult?.submissionId || "SUB_SUCCESS"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Database Status:</span>
                <span className="font-semibold text-emerald-700">Submitted</span>
              </div>
            </div>

            <button
              onClick={handleBackToAssignments}
              className="px-8 py-3 rounded-xl text-white font-semibold text-sm hover:opacity-90 shadow-md cursor-pointer"
              style={{ background: NAVY }}
            >
              Back to Assignments
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
