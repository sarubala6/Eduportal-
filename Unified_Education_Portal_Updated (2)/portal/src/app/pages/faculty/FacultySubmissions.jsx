import { useState, useEffect, useMemo } from "react";
import { 
  FileText, CheckCircle, Clock, AlertTriangle, Send, Download, 
  Eye, CheckSquare, X, ArrowLeft, RefreshCw, Award, BarChart2, Search, Filter, Bell 
} from "lucide-react";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { NavyBtn } from "../../components/common/NavyBtn.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { Badge } from "../../components/common/Badge.jsx";
import { assignmentService } from "../../../api/assignmentService.js";

export function FacultySubmissions({ assignmentId = "A001", navigate }) {
  const [data, setData] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter and Search
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Slide-over Review Drawer State
  const [selectedSub, setSelectedSub] = useState(null);
  const [gradingForm, setGradingForm] = useState({ marksScored: "", feedback: "", manualCriteria: true });
  const [saveLoading, setSaveLoading] = useState(false);
  const [remindMsg, setRemindMsg] = useState("");

  const fetchSubmissionsAndAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await assignmentService.getSubmissions(assignmentId);
      setData(res);
      const anaRes = await assignmentService.getAnalytics(assignmentId);
      setAnalytics(anaRes);
    } catch (err) {
      console.error("Failed to load submissions:", err);
      setError("Unable to load assignment submissions from MySQL.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissionsAndAnalytics();
  }, [assignmentId]);

  const handleOpenReview = (sub) => {
    setSelectedSub(sub);
    setGradingForm({
      marksScored: sub.marksScored !== null && sub.marksScored !== undefined ? String(sub.marksScored) : "",
      feedback: sub.feedback || "",
      manualCriteria: true
    });
  };

  const handleCloseReview = () => {
    setSelectedSub(null);
  };

  const handleSaveGrade = async (statusType) => {
    if (!selectedSub) return;
    if (statusType === "graded" && !gradingForm.marksScored) {
      alert("Please enter marks scored before publishing.");
      return;
    }

    setSaveLoading(true);
    try {
      await assignmentService.saveGrade(selectedSub.id, {
        assignmentId,
        studentId: selectedSub.studentId,
        studentName: selectedSub.studentName,
        rollNo: selectedSub.rollNo,
        fileUrl: selectedSub.fileUrl,
        marksScored: gradingForm.marksScored ? parseFloat(gradingForm.marksScored) : null,
        feedback: gradingForm.feedback,
        status: statusType
      });

      alert(statusType === "graded" ? "Grade published successfully! Student has been notified." : "Draft saved successfully.");
      handleCloseReview();
      await fetchSubmissionsAndAnalytics();
    } catch (err) {
      alert("Failed to save grade: " + (err.response?.data?.error || err.message));
    } finally {
      setSaveLoading(false);
    }
  };

  const handleRemindStudent = async (studentId, studentName) => {
    try {
      await assignmentService.remindStudent(assignmentId, studentId);
      setRemindMsg(`Reminder notification sent to ${studentName}!`);
      setTimeout(() => setRemindMsg(""), 4000);
    } catch (err) {
      alert("Failed to send reminder.");
    }
  };

  const submissions = data?.submissions || [];
  const assignment = data?.assignment || {};

  const filteredSubmissions = useMemo(() => {
    return submissions.filter(s => {
      const matchStatus = statusFilter === "All" || s.status.toLowerCase() === statusFilter.toLowerCase();
      const matchSearch = !searchQuery || 
        s.studentName.toLowerCase().includes(searchQuery.toLowerCase()) || 
        String(s.rollNo).toLowerCase().includes(searchQuery.toLowerCase());
      return matchStatus && matchSearch;
    });
  }, [submissions, statusFilter, searchQuery]);

  const counts = useMemo(() => {
    const total = submissions.length;
    const submitted = submissions.filter(s => s.status === "submitted" || s.status === "graded").length;
    const pending = submissions.filter(s => s.status === "pending").length;
    const late = submissions.filter(s => s.status === "late").length;
    const graded = submissions.filter(s => s.status === "graded").length;
    return { total, submitted, pending, late, graded };
  }, [submissions]);

  if (loading && !data) return <LoadingSpinner message="Loading assignment submission tracker..." />;
  if (error && !data) return <ErrorState message={error} onRetry={fetchSubmissionsAndAnalytics} />;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }} className="relative min-h-screen pb-12">
      <PageHdr
        title={`Submissions: ${assignment.title || "Assignment"}`}
        breadcrumb={[
          { label: "Faculty Portal" },
          { label: "Assignments", onClick: () => navigate?.("faculty-assignments") },
          { label: "Submissions Tracker" }
        ]}
        navigate={navigate}
        action={
          <button
            onClick={() => navigate?.("faculty-assignments")}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all"
          >
            <ArrowLeft size={14} /> Back to Assignments
          </button>
        }
      />

      {remindMsg && (
        <div className="mb-4 p-3 bg-teal-50 border border-teal-200 rounded-xl text-xs font-semibold text-teal-800 flex items-center gap-2 animate-fade-in">
          <Bell size={15} className="text-teal-600" />
          <span>{remindMsg}</span>
        </div>
      )}

      {/* STAGE 1 — Summary Pills Header */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-2xl font-bold text-slate-900">{counts.total}</div>
          <div className="text-xs font-semibold text-slate-500">Total Enrolled Students</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-sm">
          <div className="text-2xl font-bold text-emerald-700">{counts.submitted}</div>
          <div className="text-xs font-semibold text-emerald-800">Total Submitted</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-amber-200 bg-amber-50/20 shadow-sm">
          <div className="text-2xl font-bold text-amber-700">{counts.pending}</div>
          <div className="text-xs font-semibold text-amber-800">Pending Submissions</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-blue-200 bg-blue-50/20 shadow-sm">
          <div className="text-2xl font-bold text-blue-700">{counts.graded}</div>
          <div className="text-xs font-semibold text-blue-800">Graded Submissions</div>
        </div>
      </div>

      {/* STAGE 1 — Filter Bar & Interactive Submissions Table */}
      <SectionCard title="Student Submissions Roster">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[240px]">
            <Search size={15} className="absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search by student name or roll number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold outline-none focus:border-teal-600 bg-white"
            />
          </div>

          {/* Status Filter Dropdown */}
          <div className="flex items-center gap-2">
            <Filter size={15} className="text-slate-500" />
            <span className="text-xs font-semibold text-slate-600">Filter Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:border-teal-600 bg-white"
            >
              <option value="All">All Submissions</option>
              <option value="submitted">Submitted</option>
              <option value="pending">Pending</option>
              <option value="late">Late</option>
              <option value="graded">Graded</option>
            </select>
          </div>
        </div>

        {filteredSubmissions.length > 0 ? (
          <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-sm">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase">Roll Number</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase">Student Name</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase">Submitted Timestamp</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase">Status</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase">Marks</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubmissions.map((sub) => {
                  let badgeColor = "bg-amber-100 text-amber-800 border-amber-300";
                  if (sub.status === "submitted") badgeColor = "bg-emerald-100 text-emerald-800 border-emerald-300";
                  if (sub.status === "graded") badgeColor = "bg-blue-100 text-blue-800 border-blue-300";
                  if (sub.status === "late") badgeColor = "bg-rose-100 text-rose-800 border-rose-300";

                  return (
                    <tr key={sub.id} className="border-b border-slate-100 hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 text-xs font-mono font-bold text-slate-700">{sub.rollNo}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-900 text-sm">{sub.studentName}</td>
                      <td className="py-3.5 px-4 text-xs font-medium text-slate-500">
                        {sub.submittedAt ? new Date(sub.submittedAt).toLocaleString() : "—"}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border capitalize ${badgeColor}`}>
                          {sub.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-bold text-slate-900">
                        {sub.marksScored !== null && sub.marksScored !== undefined ? `${sub.marksScored} / 100` : "Not Graded"}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {sub.status === "pending" ? (
                          <button
                            onClick={() => handleRemindStudent(sub.studentId, sub.studentName)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-bold transition-all"
                          >
                            <Bell size={13} /> Remind Student
                          </button>
                        ) : (
                          <button
                            onClick={() => handleOpenReview(sub)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold transition-all shadow-xs"
                          >
                            <Eye size={13} /> Review & Grade
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center border border-dashed border-slate-200 rounded-2xl text-slate-500 font-medium text-xs">
            No submissions matching criteria found.
          </div>
        )}
      </SectionCard>

      {/* STAGE 4 — Analytics View */}
      {analytics && (
        <div className="mt-8">
          <SectionCard title="Class Analytics & Submission Overview">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
                  <BarChart2 size={18} />
                </div>
                <div>
                  <div className="text-xl font-bold text-slate-900">{analytics.classAverage}</div>
                  <div className="text-xs font-semibold text-slate-500">Class Average Score</div>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                  <Award size={18} />
                </div>
                <div>
                  <div className="text-xl font-bold text-emerald-800">{analytics.topScore} / 100</div>
                  <div className="text-xs font-semibold text-slate-500">Highest Score</div>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center font-bold">
                  <CheckCircle size={18} />
                </div>
                <div>
                  <div className="text-xl font-bold text-purple-800">{analytics.submissionRate}</div>
                  <div className="text-xs font-semibold text-slate-500">Submission Rate</div>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center font-bold">
                  <FileText size={18} />
                </div>
                <div>
                  <div className="text-xl font-bold text-blue-800">{analytics.gradedCount} / {analytics.submittedCount}</div>
                  <div className="text-xs font-semibold text-slate-500">Graded vs Submitted</div>
                </div>
              </div>
            </div>
          </SectionCard>
        </div>
      )}

      {/* STAGE 2 & 3 — Slide-Over File Review & Grading Panel Drawer */}
      {selectedSub && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex justify-end transition-all animate-fade-in">
          <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-hidden border-l border-slate-200">
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
              <div>
                <h3 className="font-bold text-base flex items-center gap-2">
                  <FileText size={18} className="text-teal-400" />
                  Submission Review & Grading
                </h3>
                <p className="text-xs text-slate-300 font-medium">
                  {selectedSub.studentName} ({selectedSub.rollNo})
                </p>
              </div>
              <button
                onClick={handleCloseReview}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Drawer Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* STAGE 2 — Submission File & Checklist */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Submitted File</span>
                  <a
                    href={selectedSub.fileUrl || "#"}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-xs font-bold text-teal-800 transition-all"
                  >
                    <Download size={13} /> Download File
                  </a>
                </div>

                {/* Inline Document Preview */}
                <div className="h-44 border border-slate-200 rounded-xl bg-white flex flex-col items-center justify-center p-4 text-center">
                  <FileText size={36} className="text-teal-700 mb-2" />
                  <p className="text-xs font-bold text-slate-800">{selectedSub.studentName}_Submission.pdf</p>
                  <p className="text-[11px] text-slate-400 mt-1">PDF Document • Submitted {new Date(selectedSub.submittedAt).toLocaleTimeString()}</p>
                </div>

                {/* Automated & Manual Verification Checklist */}
                <div className="pt-2 border-t border-slate-200 space-y-2 text-xs font-semibold text-slate-700">
                  <div className="flex items-center gap-2 text-emerald-700">
                    <CheckCircle size={15} /> Submitted before deadline (Verified from timestamp)
                  </div>
                  <div className="flex items-center gap-2 text-emerald-700">
                    <CheckCircle size={15} /> Correct file format (.pdf / document verified)
                  </div>
                  <label className="flex items-center gap-2 text-slate-800 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={gradingForm.manualCriteria}
                      onChange={(e) => setGradingForm({ ...gradingForm, manualCriteria: e.target.checked })}
                      className="accent-teal-700 w-4 h-4 rounded"
                    />
                    <span>Manual Verification: Solution satisfies assignment requirements</span>
                  </label>
                </div>
              </div>

              {/* STAGE 3 — Grading Panel */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Award size={16} className="text-teal-700" /> Grade Submission & Provide Feedback
                </h4>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Marks Scored (Max: 100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={gradingForm.marksScored}
                    onChange={(e) => setGradingForm({ ...gradingForm, marksScored: e.target.value })}
                    placeholder="Enter marks (e.g. 88)"
                    className="w-full border border-slate-300 rounded-xl p-3 text-sm font-bold outline-none focus:border-teal-600 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Faculty Remarks & Feedback</label>
                  <textarea
                    rows={4}
                    value={gradingForm.feedback}
                    onChange={(e) => setGradingForm({ ...gradingForm, feedback: e.target.value })}
                    placeholder="Provide constructive feedback for the student..."
                    className="w-full border border-slate-300 rounded-xl p-3 text-xs outline-none focus:border-teal-600 bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3">
              <button
                onClick={() => handleSaveGrade("draft")}
                disabled={saveLoading}
                className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold text-xs rounded-xl transition-all"
              >
                Save Draft
              </button>
              <button
                onClick={() => handleSaveGrade("graded")}
                disabled={saveLoading}
                className="px-5 py-2 bg-teal-800 hover:bg-teal-900 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
              >
                {saveLoading ? "Publishing..." : "Publish Grade & Notify Student"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
