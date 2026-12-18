import { useState, useEffect } from "react";
import {
  Eye,
  Plus,
  CheckCircle,
  AlertCircle,
  MessageSquare
} from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";
import { NavyBtn } from "../../components/common/NavyBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { studentService } from "../../../api/studentService.js";
import { NAVY } from "../../data/themeConfig.js";

export function StudentGrievance({ navigate }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Quick Complaint form state
  const [category, setCategory] = useState("Infrastructure");
  const [priority, setPriority] = useState("Medium");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successToast, setSuccessToast] = useState("");

  const fetchGrievances = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await studentService.getGrievances();
      setComplaints(data);
    } catch (err) {
      setError("Failed to fetch complaint history from server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGrievances();
  }, []);

  const handleQuickSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSuccessToast("");

    if (!subject.trim()) {
      setFormError("Please enter a subject for your complaint.");
      return;
    }
    if (!description.trim()) {
      setFormError("Please provide a detailed description.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await studentService.submitGrievance({
        category,
        priority,
        subject: subject.trim(),
        description: description.trim()
      });

      // Refetch latest records from shared store
      const updatedList = await studentService.getGrievances();
      setComplaints(updatedList);

      setSubject("");
      setDescription("");
      setSuccessToast(`Complaint ${res.id || 'submitted'} successfully! Sent to Admin & relevant department.`);
    } catch (err) {
      setFormError("Failed to submit complaint. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading complaint history from API..." />;
  if (error) return <ErrorState message={error} onRetry={fetchGrievances} />;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="Grievance"
        breadcrumb={[{ label: "Student Portal" }, { label: "Grievance" }]}
        navigate={navigate}
        action={<NavyBtn label="New Complaint" icon={Plus} onClick={() => navigate("complaint-submit")} />}
      />

      {successToast && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 mb-5 flex items-center justify-between shadow-sm animate-fade-in">
          <div className="flex items-center gap-3">
            <CheckCircle className="text-emerald-600 flex-shrink-0" size={20} />
            <span className="text-sm font-semibold text-emerald-900">{successToast}</span>
          </div>
          <button onClick={() => setSuccessToast("")} className="text-xs text-emerald-700 hover:underline">
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <SectionCard title={`Complaint History (${complaints.length})`}>
            <table className="w-full">
              <Th cols={["ID", "Subject", "Category", "Date", "Priority", "Status", "Action"]} />
              <tbody>
                {complaints && complaints.length > 0 ? (
                  complaints.map((c) => (
                    <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-4 text-xs font-mono text-slate-500">{c.id}</td>
                      <td className="py-3.5 px-4 text-sm font-medium text-slate-900">{c.subject}</td>
                      <td className="py-3.5 px-4 text-sm text-slate-600">{c.category}</td>
                      <td className="py-3.5 px-4 text-sm text-slate-600">{c.date}</td>
                      <td className="py-3.5 px-4"><Badge text={c.priority} /></td>
                      <td className="py-3.5 px-4"><Badge text={c.status} /></td>
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => navigate("complaint-details", c)}
                          className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 flex items-center gap-1"
                        >
                          <Eye size={11} /> View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-6 text-center">
                      <EmptyState title="No Complaints Logged" description="You have not submitted any complaints yet." />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </SectionCard>
        </div>

        <SectionCard title="Quick Complaint">
          <form onSubmit={handleQuickSubmit} className="p-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-500 bg-white"
              >
                <option>Infrastructure</option>
                <option>Academic</option>
                <option>Finance</option>
                <option>Facilities</option>
                <option>Hostel / IT</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-500 bg-white"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Subject</label>
              <input
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setFormError("");
                }}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-500"
                placeholder="Brief subject..."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setFormError("");
                }}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-500 resize-none"
                placeholder="Describe your complaint..."
              />
            </div>

            {formError && (
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-2.5 text-xs text-rose-700 flex items-center gap-1.5">
                <AlertCircle size={13} className="text-rose-500 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl text-white text-sm font-semibold hover:opacity-90 flex items-center justify-center gap-2 transition-opacity shadow-md"
              style={{ background: NAVY }}
            >
              <MessageSquare size={14} />
              {submitting ? "Submitting..." : "Submit Complaint"}
            </button>
          </form>
        </SectionCard>
      </div>
    </div>
  );
}
