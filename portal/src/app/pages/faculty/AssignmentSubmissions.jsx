import { useState, useEffect, useMemo } from "react";
import { ArrowLeft, Download, Save, CheckCircle, Clock, AlertCircle, FileText, BarChart2 } from "lucide-react";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { assignmentService } from "../../../api/assignmentService.js";

export function AssignmentSubmissions({ assignmentId = "FA101", navigate, showToast }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [savingId, setSavingId] = useState(null);

  const fetchSubmissions = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await assignmentService.getSubmissions(assignmentId);
      setData(res);
    } catch (err) {
      console.error("Fetch submissions error:", err);
      setError("Unable to load student submissions roster from database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [assignmentId]);

  const handleMarksChange = (subId, value) => {
    setData(prev => {
      if (!prev) return prev;
      const updatedSubmissions = prev.submissions.map(s => {
        if (s.id === subId) {
          return { ...s, marksScored: value };
        }
        return s;
      });
      return { ...prev, submissions: updatedSubmissions };
    });
  };

  const handleSaveMarks = async (sub) => {
    setSavingId(sub.id);
    try {
      await assignmentService.saveGrade(sub.id, {
        assignmentId,
        studentId: sub.studentId,
        marksScored: sub.marksScored ? parseFloat(sub.marksScored) : 0,
        status: "graded"
      });
      showToast?.(`Marks saved for ${sub.studentName}!`);
      await fetchSubmissions();
    } catch (err) {
      alert("Failed to save marks: " + (err.response?.data?.error || err.message));
    } finally {
      setSavingId(null);
    }
  };

  const assignment = data?.assignment || {};
  const submissions = data?.submissions || [];

  const stats = useMemo(() => {
    const total = submissions.length;
    const submittedCount = submissions.filter(s => s.status === "submitted" || s.status === "late" || s.status === "graded").length;
    const pendingCount = submissions.filter(s => s.status === "pending" || s.status === "Not Submitted").length;
    
    const graded = submissions.filter(s => s.marksScored !== null && s.marksScored !== undefined);
    const avgMarks = graded.length > 0 
      ? (graded.reduce((a, b) => a + Number(b.marksScored), 0) / graded.length).toFixed(1)
      : "—";

    return { total, submittedCount, pendingCount, avgMarks };
  }, [submissions]);

  if (loading && !data) return <LoadingSpinner message="Loading assignment submissions..." />;
  if (error && !data) return <ErrorState message={error} onRetry={fetchSubmissions} />;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }} className="pb-12">
      <PageHdr
        title={`Submissions: ${assignment.title || "Assignment Details"}`}
        breadcrumb={[
          { label: "Faculty Portal" },
          { label: "Assignments", onClick: () => navigate("faculty-assignments") },
          { label: "View Submissions" }
        ]}
        navigate={navigate}
        action={
          <button
            onClick={() => navigate("faculty-assignments")}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all"
          >
            <ArrowLeft size={14} /> Back to Assignments
          </button>
        }
      />

      {/* Assignment Info Banner & Summary Stats */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-1">{assignment.title || "Data Structures Assignment"}</h2>
            <div className="flex items-center gap-3 text-xs text-slate-500 font-semibold">
              <span>Subject: <strong className="text-slate-800">{assignment.subject || "Data Structures"}</strong></span>
              <span>•</span>
              <span>Due Date: <strong className="text-slate-800">{assignment.due || "Jul 30, 2026"}</strong></span>
              <span>•</span>
              <span>Max Marks: <strong className="text-slate-800">{assignment.maxMarks || 100}</strong></span>
            </div>
          </div>
        </div>

        {/* Summary Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
            <div className="text-2xl font-bold text-slate-900">{stats.total}</div>
            <div className="text-xs font-semibold text-slate-500">Total Enrolled Students</div>
          </div>
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/30">
            <div className="text-2xl font-bold text-emerald-800">{stats.submittedCount}</div>
            <div className="text-xs font-semibold text-emerald-900">Submitted Count</div>
          </div>
          <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/30">
            <div className="text-2xl font-bold text-rose-800">{stats.pendingCount}</div>
            <div className="text-xs font-semibold text-rose-900">Pending Submissions</div>
          </div>
          <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/30">
            <div className="text-2xl font-bold text-blue-800">{stats.avgMarks}</div>
            <div className="text-xs font-semibold text-blue-900">Average Marks</div>
          </div>
        </div>
      </div>

      {/* Submissions Table */}
      <SectionCard title="Student Submissions & Marks Awarded">
        <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-sm">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase">Student Name</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase">Roll No</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase">Submitted At</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase">File</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase">Status</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase">Marks Awarded</th>
                <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((sub) => {
                const isPending = sub.status === "pending" || sub.status === "Not Submitted";

                return (
                  <tr key={sub.id} className="border-b border-slate-100 hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900 text-sm">{sub.studentName}</td>
                    <td className="py-3.5 px-4 text-xs font-mono font-bold text-slate-700">{sub.rollNo}</td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-500">
                      {sub.submittedAt ? new Date(sub.submittedAt).toLocaleString() : "—"}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold">
                      {sub.fileUrl ? (
                        <a
                          href={sub.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-teal-800 hover:underline"
                        >
                          <Download size={13} /> Download
                        </a>
                      ) : (
                        <span className="text-slate-400">No file</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {isPending ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
                          Not Submitted
                        </span>
                      ) : sub.status === "late" ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
                          Late
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                          Submitted
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        disabled={isPending}
                        value={sub.marksScored !== null && sub.marksScored !== undefined ? sub.marksScored : ""}
                        onChange={(e) => handleMarksChange(sub.id, e.target.value)}
                        placeholder="0-100"
                        className="w-24 border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-bold outline-none focus:border-teal-600 bg-white disabled:bg-slate-100"
                      />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleSaveMarks(sub)}
                        disabled={isPending || savingId === sub.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-lg shadow-xs transition-all disabled:opacity-40"
                      >
                        <Save size={13} />
                        {savingId === sub.id ? "Saving..." : "Save Marks"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
