import { useState, useEffect } from "react";
import {
  FileText,
  Eye,
  Plus,
  Briefcase,
  CheckCircle,
  AlertCircle,
  X
} from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { NAVY } from "../../data/themeConfig.js";
import { academicService } from "../../../api/academicService.js";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";

export function StudentInternship({ navigate }) {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [applyingId, setApplyingId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const fetchInternships = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await academicService.getInternships();
      if (Array.isArray(data)) {
        setInternships(data);
      } else {
        setInternships([]);
      }
    } catch (err) {
      console.error("Failed to load internships:", err);
      setError("Failed to fetch internships from MySQL: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInternships();
  }, []);

  const showNotification = (msg, isError = false) => {
    setToastMessage({ text: msg, isError });
    setTimeout(() => setToastMessage(null), 5000);
  };

  const handleApply = async (internshipId, e) => {
    if (e) e.stopPropagation();
    setApplyingId(internshipId);
    try {
      const res = await academicService.applyInternship(internshipId, {
        type: "internship",
        entityId: internshipId,
        statement: `Application submitted for internship ${internshipId}`
      });

      if (res.success || res.applicationId) {
        showNotification(res.message || "Applied successfully for internship!");
        setInternships((prev) =>
          prev.map((item) =>
            item.id === internshipId
              ? { ...item, applied: 1, hasApplied: true, applicationStatus: "Applied" }
              : item
          )
        );
      } else {
        showNotification(res.message || res.error || "Unable to apply right now.", true);
      }
    } catch (err) {
      console.error("Internship application error:", err);
      const status = err.response?.status;
      const data = err.response?.data;
      const msg = data?.error || data?.message || err.message;

      if (status === 409 || msg?.toLowerCase().includes("already applied")) {
        showNotification("You have already applied for this internship.", false);
        setInternships((prev) =>
          prev.map((item) =>
            item.id === internshipId
              ? { ...item, applied: 1, hasApplied: true, applicationStatus: "Applied" }
              : item
          )
        );
      } else {
        showNotification(msg || "Unable to submit application. Please try again.", true);
      }
    } finally {
      setApplyingId(null);
    }
  };

  if (loading && internships.length === 0) return <LoadingSpinner message="Loading internship listings from API..." />;
  if (error && internships.length === 0) return <ErrorState message={error} onRetry={fetchInternships} />;

  const appliedCount = internships.filter(i => i.hasApplied || i.applied || (i.applicationStatus && i.applicationStatus !== "")).length;
  const openCount = internships.filter(i => !i.hasApplied && !i.applied && ((i.status || "").toLowerCase() === "open" || (i.status || "").toLowerCase() === "active")).length;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="Internship"
        breadcrumb={[{ label: "Student Portal" }, { label: "Internship" }]}
        navigate={navigate}
      />

      {toastMessage && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium transition-all ${
            toastMessage.isError
              ? "bg-rose-50 border-rose-200 text-rose-800"
              : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}
        >
          {toastMessage.isError ? (
            <AlertCircle size={18} className="text-rose-600 flex-shrink-0" />
          ) : (
            <CheckCircle size={18} className="text-emerald-600 flex-shrink-0" />
          )}
          <span>{toastMessage.text}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="ml-2 text-slate-400 hover:text-slate-600"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard label="Open Opportunities" value={String(openCount)} sub="Available Now" icon={Briefcase} />
        <StatCard label="My Applications" value={String(appliedCount)} sub="Applied Status" icon={CheckCircle} />
        <StatCard label="Total Listed" value={String(internships.length)} sub="Live Database" icon={FileText} />
      </div>

      <SectionCard title="Internship Opportunities">
        <table className="w-full">
          <Th cols={["Company", "Role", "Duration", "Stipend", "Location", "Deadline", "Status", "Action"]} />
          <tbody>
            {internships && internships.length > 0 ? (
              internships.map((i) => {
                const isApplied = Boolean(i.hasApplied || i.applied || i.applicationStatus);
                const displayStatus = isApplied ? (i.applicationStatus || "Applied") : (i.status || "Open");
                const isApplying = applyingId === i.id;

                return (
                  <tr key={i.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 text-sm font-bold text-slate-900">{i.company}</td>
                    <td className="py-3.5 px-4 text-sm text-slate-700 font-medium">{i.role}</td>
                    <td className="py-3.5 px-4 text-sm text-slate-600">{i.duration}</td>
                    <td className="py-3.5 px-4 text-sm font-semibold text-green-700">{i.stipend}</td>
                    <td className="py-3.5 px-4 text-sm text-slate-600">{i.location}</td>
                    <td className="py-3.5 px-4 text-sm text-slate-600">{i.deadline}</td>
                    <td className="py-3.5 px-4"><Badge text={displayStatus} /></td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => navigate("internship-details", i)}
                          className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 flex items-center gap-1 transition-colors"
                          title="View Details"
                        >
                          <Eye size={11} /> View
                        </button>
                        {isApplied ? (
                          <span className="text-xs px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 font-semibold flex items-center gap-1">
                            <CheckCircle size={11} /> Applied
                          </span>
                        ) : (
                          <button
                            disabled={isApplying}
                            onClick={(e) => handleApply(i.id, e)}
                            className={`text-xs px-2.5 py-1.5 rounded-lg text-white hover:opacity-90 flex items-center gap-1 shadow-sm transition-all ${
                              isApplying ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                            style={{ background: NAVY }}
                            title="Apply for Internship"
                          >
                            <Plus size={11} /> {isApplying ? "Applying..." : "Apply"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className="py-8 text-center">
                  <EmptyState title="No Internships Available" description="Industry internship opportunities will appear here once posted." />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </SectionCard>
    </div>
  );
}
