import { useState, useEffect } from "react";
import { Plus, Eye, Edit, Trash2, Calendar, BookOpen, Award, FileText } from "lucide-react";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { NavyBtn } from "../../components/common/NavyBtn.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { Badge } from "../../components/common/Badge.jsx";
import { assignmentService } from "../../../api/assignmentService.js";
import { CreateAssignment } from "./CreateAssignment.jsx";
import { AssignmentSubmissions } from "./AssignmentSubmissions.jsx";

export function FacultyAssignments({ navigate, showToast }) {
  const facultyEmail = localStorage.getItem("userEmail") || "faculty@kce.ac.in";

  const [mode, setMode] = useState("list"); // 'list' | 'create' | 'submissions'
  const [selectedAssgnId, setSelectedAssgnId] = useState(null);

  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAssignments = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await assignmentService.getAssignments();
      if (Array.isArray(data)) {
        setAssignments(data);
      } else {
        setAssignments([]);
      }
    } catch (err) {
      console.error("Failed to load faculty assignments:", err);
      setError("Unable to load assignments from database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const handleDelete = async (id, title) => {
    if (window.confirm(`Are you sure you want to delete assignment "${title}"?`)) {
      try {
        await assignmentService.deleteAssignment(id);
        showToast?.(`Assignment "${title}" deleted successfully.`);
        fetchAssignments();
      } catch (err) {
        alert("Failed to delete assignment: " + (err.response?.data?.error || err.message));
      }
    }
  };

  const handleOpenSubmissions = (id) => {
    setSelectedAssgnId(id);
    setMode("submissions");
  };

  if (mode === "create") {
    return <CreateAssignment navigate={(target) => { if (target === "faculty-assignments") setMode("list"); else navigate(target); }} showToast={showToast} />;
  }

  if (mode === "submissions") {
    return <AssignmentSubmissions assignmentId={selectedAssgnId || "FA101"} navigate={(target) => { if (target === "faculty-assignments") setMode("list"); else navigate(target); }} showToast={showToast} />;
  }

  if (loading && assignments.length === 0) return <LoadingSpinner message="Loading faculty assignments catalog..." />;
  if (error && assignments.length === 0) return <ErrorState message={error} onRetry={fetchAssignments} />;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }} className="pb-12">
      <PageHdr
        title="Faculty Assignments"
        breadcrumb={[{ label: "Faculty Portal" }, { label: "Assignments" }]}
        navigate={navigate}
        action={
          <NavyBtn
            label="+ Create Assignment"
            icon={Plus}
            onClick={() => setMode("create")}
          />
        }
      />

      <SectionCard title={`Published Assignments (${assignments.length})`}>
        {assignments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {assignments.map((a) => {
              const dueStr = a.due || a.dueDate || "Jul 30, 2026";
              const dueDateObj = new Date(dueStr);
              const isExpired = !isNaN(dueDateObj.getTime()) && dueDateObj < new Date();
              const statusLabel = isExpired ? "Expired" : (a.status || "Active");
              const badgeVariant = isExpired ? "rose" : "teal";

              return (
                <div
                  key={a.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Header: Subject & Status Badge */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-md border border-teal-200">
                        {a.subject || "Computer Science"}
                      </span>
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                        isExpired ? "bg-rose-100 text-rose-800 border-rose-300" : "bg-emerald-100 text-emerald-800 border-emerald-300"
                      }`}>
                        {statusLabel}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="font-bold text-slate-900 text-base mb-3 line-clamp-2">{a.title}</h3>

                    {/* Details: Due Date & Max Marks */}
                    <div className="space-y-1.5 text-xs text-slate-600 font-semibold mb-5 bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-slate-500">
                          <Calendar size={13} className="text-teal-700" /> Due Date:
                        </span>
                        <span className="font-bold text-slate-900">{dueStr}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-slate-500">
                          <Award size={13} className="text-teal-700" /> Max Marks:
                        </span>
                        <span className="font-bold text-slate-900">{a.max_marks || a.marks || 100} Marks</span>
                      </div>
                    </div>
                  </div>

                  {/* 3 Action Buttons: View Submissions, Edit, Delete */}
                  <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                    <button
                      onClick={() => handleOpenSubmissions(a.id)}
                      className="flex-1 py-2 bg-teal-800 hover:bg-teal-900 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5"
                    >
                      <Eye size={13} /> View Submissions
                    </button>
                    <button
                      onClick={() => setMode("create")}
                      className="p-2 border border-slate-300 rounded-xl text-slate-700 hover:bg-slate-100 transition-all"
                      title="Edit Assignment"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(a.id, a.title)}
                      className="p-2 border border-rose-200 rounded-xl text-rose-600 hover:bg-rose-50 transition-all"
                      title="Delete Assignment"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No assignments yet"
            description="Create your first assignment to share problem statements and accept student submissions."
            actionLabel="+ Create Assignment"
            onAction={() => setMode("create")}
          />
        )}
      </SectionCard>
    </div>
  );
}
