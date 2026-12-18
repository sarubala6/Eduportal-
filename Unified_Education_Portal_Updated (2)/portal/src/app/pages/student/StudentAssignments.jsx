import { useState, useEffect } from "react";
import { Upload, CheckCircle, Eye, Award, Clock, Download, FileText } from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";
import { ExportBtn } from "../../components/common/ExportBtn.jsx";
import { NavyBtn } from "../../components/common/NavyBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { studentService } from "../../../api/studentService.js";
import { NAVY } from "../../data/themeConfig.js";

export function StudentAssignments({ navigate }) {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAssignments = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await studentService.getAssignments();
      if (Array.isArray(data)) {
        setAssignments(data);
      } else {
        setAssignments([]);
      }
    } catch (err) {
      console.error("Fetch assignments error:", err);
      setError("Failed to fetch assignment records from MySQL: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  if (loading && assignments.length === 0) return <LoadingSpinner message="Loading assignments from MySQL..." />;
  if (error && assignments.length === 0) return <ErrorState message={error} onRetry={fetchAssignments} />;

  // Purely computed database statistics
  const pendingCount = assignments.filter((a) => (a.status || "").toLowerCase() === "pending").length;
  const submittedCount = assignments.filter((a) => (a.status || "").toLowerCase() === "submitted").length;
  const gradedCount = assignments.filter((a) => (a.status || "").toLowerCase() === "graded" || (a.marks && a.marks !== "—" && a.marks !== "Pending" && a.marks !== "")).length;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="Assignments"
        breadcrumb={[{ label: "Student Portal" }, { label: "Assignments" }]}
        navigate={navigate}
        action={
          <div className="flex gap-3">
            <ExportBtn navigate={navigate} />
            <NavyBtn
              label="Upload Assignment"
              icon={Upload}
              onClick={() => {
                const firstPending = assignments.find(a => (a.status || "").toLowerCase() === "pending") || assignments[0];
                navigate("upload-assignment", firstPending);
              }}
            />
          </div>
        }
      />

      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard label="Pending" value={String(pendingCount)} sub="Need Submission" icon={Clock} />
        <StatCard label="Submitted" value={String(submittedCount)} sub="Awaiting Grade" icon={CheckCircle} />
        <StatCard label="Graded" value={String(gradedCount)} sub="Completed" icon={Award} />
      </div>

      <SectionCard title={`All Assignments (${assignments.length})`}>
        <table className="w-full">
          <Th cols={["Subject", "Title", "Due Date", "Status", "Marks", "Submission", "Actions"]} />
          <tbody>
            {assignments && assignments.length > 0 ? (
              assignments.map((a) => {
                const isPending = (a.status || "").toLowerCase() === "pending";
                const isSubmitted = (a.status || "").toLowerCase() === "submitted";
                const isGraded = (a.status || "").toLowerCase() === "graded";
                const fileUrl = a.filePath || a.file_path || (isSubmitted || isGraded ? `/api/student/assignments/${a.id}/file` : null);

                return (
                  <tr key={a.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 text-sm text-slate-500 font-medium">{a.subject}</td>
                    <td className="py-3.5 px-4 text-sm font-semibold text-slate-900">{a.title}</td>
                    <td className="py-3.5 px-4 text-sm text-slate-600">{a.dueDate || a.due}</td>
                    <td className="py-3.5 px-4"><Badge text={a.status || "Pending"} /></td>
                    <td className="py-3.5 px-4 text-sm font-bold text-slate-700">{a.marks || "—"}</td>
                    <td className="py-3.5 px-4 text-xs">
                      {fileUrl ? (
                        <a
                          href={fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-teal-900 font-semibold hover:underline bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200"
                          title="Download / View submitted file"
                        >
                          <FileText size={12} /> View File
                        </a>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate("assignment-details", a)}
                          className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 flex items-center gap-1 transition-colors"
                          title="View Details"
                        >
                          <Eye size={11} /> View
                        </button>
                        {isPending ? (
                          <button
                            onClick={() => navigate("upload-assignment", a)}
                            className="text-xs px-3 py-1.5 rounded-lg text-white hover:opacity-90 flex items-center gap-1 transition-opacity shadow-sm"
                            style={{ background: NAVY }}
                            title="Submit Assignment"
                          >
                            <Upload size={11} /> Submit
                          </button>
                        ) : isSubmitted ? (
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-semibold flex items-center gap-1">
                              <CheckCircle size={11} /> Submitted
                            </span>
                            <button
                              onClick={() => navigate("upload-assignment", a)}
                              className="text-[11px] px-2 py-1 rounded text-slate-500 hover:text-slate-800 border border-slate-200 hover:bg-slate-50"
                              title="Resubmit / Update PDF"
                            >
                              Update
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs px-2.5 py-1 rounded-lg bg-purple-100 text-purple-800 font-semibold flex items-center gap-1">
                            <Award size={11} /> Graded
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="py-8 text-center">
                  <EmptyState title="No Assignments Found" description="No subjects have been added for your semester yet. Contact your administrator." />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </SectionCard>
    </div>
  );
}
