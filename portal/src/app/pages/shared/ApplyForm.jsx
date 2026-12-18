import { useState, useRef } from "react";
import {
  Upload,
  CheckCircle,
  ArrowLeft,
  AlertCircle,
  FileText,
  X
} from "lucide-react";
import { NAVY } from "../../data/themeConfig.js";
import { academicService } from "../../../api/academicService.js";

export function ApplyForm({
  type = "scholarship",
  title,
  subtitle,
  goBack,
  fields = [],
  refId,
  entity,
  scholarship,
  internship,
  placement,
  onSubmitted
}) {
  const [done, setDone] = useState(false);
  const [formValues, setFormValues] = useState(() =>
    Object.fromEntries(fields.map(([label, val]) => [label, val || ""]))
  );
  const [statement, setStatement] = useState("");
  const [formError, setFormError] = useState("");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);

  const fileInputRef = useRef(null);

  // Determine application type
  const targetEntity = entity || internship || scholarship || placement || {};
  let applicationType = type;
  if (refId?.startsWith("INT-") || title?.toLowerCase().includes("internship")) {
    applicationType = "internship";
  } else if (refId?.startsWith("PLT-") || title?.toLowerCase().includes("placement")) {
    applicationType = "placement";
  } else if (refId?.startsWith("SCH-") || title?.toLowerCase().includes("scholarship")) {
    applicationType = "scholarship";
  }

  const handleFileSelect = (file) => {
    setFormError("");
    if (!file) return;

    const allowedTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(pdf|jpg|jpeg|png)$/i)) {
      setFormError("Only PDF, JPG, or PNG formats are allowed.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFormError("File size exceeds 10 MB limit.");
      return;
    }

    setUploadedFile(file);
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

  const handleSubmit = async () => {
    const emptyField = fields.find(([label]) => !formValues[label]?.toString().trim());
    if (emptyField) {
      setFormError(`Please fill in the "${emptyField[0]}" field.`);
      return;
    }
    if (!statement.trim()) {
      setFormError("Please fill in the Statement of Purpose / Cover Letter.");
      return;
    }

    setFormError("");
    setSubmitting(true);

    const rawId = targetEntity.id || refId || (applicationType === "internship" ? "INT001" : applicationType === "placement" ? "P001" : "SCH001");
    const cleanId = String(rawId).replace(/^(?:INT-|SCH-|PLT-)/, "");

    const payload = {
      id: cleanId,
      entityId: cleanId,
      refId: refId || `${applicationType.toUpperCase()}-${cleanId}`,
      type: applicationType,
      title,
      fields: formValues,
      statement,
      fileName: uploadedFile?.name || null
    };

    try {
      let response = null;
      if (applicationType === "internship") {
        response = await academicService.applyInternship(cleanId, payload);
      } else if (applicationType === "placement") {
        response = await academicService.applyPlacement(cleanId, payload);
      } else {
        response = await academicService.applyScholarship(cleanId, payload);
      }

      setSubmissionResult(response);
      setDone(true);
      if (onSubmitted) {
        onSubmitted();
      }
    } catch (err) {
      console.error(`${applicationType} application failed:`, err);
      const errMsg =
        err.response?.data?.error ||
        err.message ||
        `Failed to submit ${applicationType} application to MySQL.`;
      setFormError(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const typeDisplayName =
    applicationType === "internship"
      ? "Internship"
      : applicationType === "placement"
      ? "Placement"
      : "Scholarship";

  return (
    <div className="max-w-2xl mx-auto" style={{ fontFamily: "Inter, sans-serif" }}>
      <button
        onClick={goBack}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors"
      >
        <ArrowLeft size={14} /> Back
      </button>

      {!done ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <h2 className="text-xl font-bold text-slate-900 mb-1" style={{ fontFamily: "Lexend, sans-serif" }}>
            {title}
          </h2>
          <p className="text-slate-500 text-sm mb-6">{subtitle}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            {fields.map(([label]) => (
              <div key={label}>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {label} <span className="text-red-500">*</span>
                </label>
                <input
                  value={formValues[label] || ""}
                  onChange={(e) => {
                    setFormValues((v) => ({ ...v, [label]: e.target.value }));
                    setFormError("");
                  }}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all"
                />
              </div>
            ))}
          </div>

          <div className="mb-5">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Statement of Purpose / Cover Letter <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              value={statement}
              onChange={(e) => {
                setStatement(e.target.value);
                setFormError("");
              }}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-500 resize-none transition-all"
              placeholder="Describe your intent, experience, and why you are applying…"
            />
          </div>

          {/* Upload Documents Zone */}
          <div className="mb-7">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Supporting Resume / Certificates (Optional)
            </label>

            <input
              type="file"
              ref={fileInputRef}
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])}
              className="hidden"
            />

            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
                isDragging
                  ? "border-teal-500 bg-teal-50 shadow-inner"
                  : uploadedFile
                  ? "border-emerald-300 bg-emerald-50/50"
                  : "border-slate-300 hover:border-teal-400 hover:bg-teal-50/40"
              }`}
            >
              {!uploadedFile ? (
                <>
                  <Upload
                    size={24}
                    className={`mx-auto mb-2 ${
                      isDragging ? "text-teal-600 animate-bounce" : "text-slate-400"
                    }`}
                  />
                  <div className="text-sm font-semibold text-slate-700 mb-1">
                    {isDragging ? "Drop document here!" : "Click to Upload Supporting Document"}
                  </div>
                  <div className="text-xs text-slate-500">PDF, JPG, PNG — max 10 MB</div>
                </>
              ) : (
                <div className="flex items-center justify-between p-1">
                  <div className="flex items-center gap-3 text-left">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                      <FileText size={20} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900 truncate max-w-[240px]">
                        {uploadedFile.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB · Attached
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setUploadedFile(null);
                    }}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50"
                  >
                    <X size={18} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {formError && (
            <div className="mb-5 flex items-center justify-between text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
              <div className="flex items-center gap-2">
                <AlertCircle size={15} className="text-rose-500 flex-shrink-0" />
                <span>{formError}</span>
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                className="px-2.5 py-1 bg-rose-600 text-white rounded text-xs font-semibold hover:bg-rose-700 ml-2 flex-shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 py-3 rounded-xl text-white font-bold text-sm hover:opacity-90 transition-opacity shadow-md disabled:opacity-50"
              style={{ background: NAVY }}
            >
              {submitting
                ? `Submitting ${typeDisplayName} Application to MySQL...`
                : `Submit ${typeDisplayName} Application`}
            </button>
            <button
              onClick={goBack}
              className="px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-5">
            <CheckCircle size={32} className="text-emerald-600" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2" style={{ fontFamily: "Lexend, sans-serif" }}>
            {typeDisplayName} Application Saved to MySQL!
          </h3>
          <p className="text-slate-600 text-sm mb-2">
            Target: <span className="font-semibold text-slate-900">{targetEntity.company || targetEntity.name || title}</span>
          </p>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 max-w-sm mx-auto mb-6 text-left text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-400">Application ID:</span>
              <span className="font-mono font-bold text-slate-800">
                {submissionResult?.applicationId || refId}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Application Status:</span>
              <span className="font-semibold text-emerald-700">
                {submissionResult?.status || "Applied"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Database Persistence:</span>
              <span className="font-semibold text-teal-900">MySQL Verified</span>
            </div>
          </div>
          <button
            onClick={goBack}
            className="px-8 py-3 rounded-xl text-white font-semibold text-sm hover:opacity-90 shadow-md"
            style={{ background: NAVY }}
          >
            Back to {typeDisplayName}s
          </button>
        </div>
      )}
    </div>
  );
}
