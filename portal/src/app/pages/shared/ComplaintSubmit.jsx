import { useState } from "react";
import {
  CheckCircle,
  ArrowLeft
} from "lucide-react";
import { COMPLAINT_DEPT_MAP, NAVY } from "../../data/mockData.jsx";
import { studentService } from "../../../api/studentService.js";

export function ComplaintSubmit({ goBack, navigate, showToast }) {
  const [form, setForm] = useState({ category: "Infrastructure", priority: "Medium", subject: "", description: "" });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdId, setCreatedId] = useState("");

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const dept = COMPLAINT_DEPT_MAP[form.category] ?? "General Administration";

  const handleSubmit = async () => {
    if (!form.subject.trim() || !form.description.trim()) return;

    setSubmitting(true);
    try {
      const res = await studentService.submitGrievance({
        category: form.category,
        priority: form.priority,
        subject: form.subject.trim(),
        description: form.description.trim()
      });

      setCreatedId(res.id || "GRV004");
      setSubmitted(true);
      showToast?.(`Complaint submitted successfully — routed to ${dept}`);
    } catch (err) {
      alert("Failed to submit complaint.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto" style={{ fontFamily: "Inter, sans-serif" }}>
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-12 text-center">
          <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} className="text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2" style={{ fontFamily: "Lexend, sans-serif" }}>
            Complaint Submitted Successfully
          </h2>
          <p className="text-slate-500 mb-1">
            Ticket ID: <span className="font-mono font-bold text-slate-800">{createdId}</span> — "{form.subject}"
          </p>
          <p className="text-slate-500 mb-8">
            It has been automatically routed to the <span className="font-semibold text-teal-950">{dept}</span> for review.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => navigate("student-grievance")}
              className="flex-1 py-3 rounded-xl text-white font-semibold text-sm hover:opacity-90 shadow-md"
              style={{ background: NAVY }}
            >
              View Grievance History
            </button>
            <button onClick={goBack} className="flex-1 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50">
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto" style={{ fontFamily: "Inter, sans-serif" }}>
      <button onClick={goBack} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors">
        <ArrowLeft size={14} /> Back
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <h2 className="text-xl font-bold text-slate-900 mb-1" style={{ fontFamily: "Lexend, sans-serif" }}>
          Submit Complaint
        </h2>
        <p className="text-slate-500 text-sm mb-6">
          All complaints are reviewed within 3 business days and routed to the relevant department automatically.
        </p>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category</label>
            <select value={form.category} onChange={(e) => set("category", e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-500 bg-white">
              {Object.keys(COMPLAINT_DEPT_MAP).map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
            <div className="text-xs text-slate-400 mt-1">
              Will be routed to: <span className="font-medium text-teal-900">{dept}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Priority</label>
            <select value={form.priority} onChange={(e) => set("priority", e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-500 bg-white">
              {["Low", "Medium", "High"].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Subject</label>
            <input value={form.subject} onChange={(e) => set("subject", e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-500" placeholder="Brief subject..." />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description</label>
            <textarea rows={5} value={form.description} onChange={(e) => set("description", e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-500 resize-none" placeholder="Describe your complaint in detail..." />
          </div>

          <div className="flex gap-3 pt-1">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 py-3 rounded-xl text-white font-bold text-sm hover:opacity-90 transition-opacity shadow-md"
              style={{ background: NAVY }}
            >
              {submitting ? "Submitting..." : "Submit Complaint"}
            </button>
            <button onClick={goBack} className="px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
