import { useState, useEffect } from "react";
import {
  FileText,
  Eye,
  Plus,
  Award,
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

export function StudentScholarship({ navigate }) {
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [applyingId, setApplyingId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const fetchScholarships = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await academicService.getScholarships();
      if (Array.isArray(data)) {
        setScholarships(data);
      } else {
        setScholarships([]);
      }
    } catch (err) {
      console.error("Failed to load scholarships:", err);
      setError("Failed to fetch scholarships from MySQL: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScholarships();
  }, []);

  const showNotification = (msg, isError = false) => {
    setToastMessage({ text: msg, isError });
    setTimeout(() => setToastMessage(null), 5000);
  };

  const handleApply = async (scholarshipId, e) => {
    if (e) e.stopPropagation();
    setApplyingId(scholarshipId);
    try {
      const res = await academicService.applyScholarship(scholarshipId, {
        type: "scholarship",
        entityId: scholarshipId,
        statement: `Application submitted for scholarship ${scholarshipId}`
      });

      if (res.success || res.applicationId) {
        showNotification(res.message || "Applied successfully for scholarship!");
        setScholarships((prev) =>
          prev.map((item) =>
            item.id === scholarshipId
              ? { ...item, applied: 1, hasApplied: true, applicationStatus: "Applied" }
              : item
          )
        );
      } else {
        showNotification(res.message || res.error || "Unable to apply right now.", true);
      }
    } catch (err) {
      console.error("Scholarship application error:", err);
      const status = err.response?.status;
      const data = err.response?.data;
      const msg = data?.error || data?.message || err.message;

      if (status === 409 || msg?.toLowerCase().includes("already applied")) {
        showNotification("You have already applied for this scholarship.", false);
        setScholarships((prev) =>
          prev.map((item) =>
            item.id === scholarshipId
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

  if (loading && scholarships.length === 0) return <LoadingSpinner message="Loading scholarships from API..." />;
  if (error && scholarships.length === 0) return <ErrorState message={error} onRetry={fetchScholarships} />;

  const appliedCount = scholarships.filter(s => s.hasApplied || s.applied || (s.applicationStatus && s.applicationStatus !== "")).length;
  const availableCount = scholarships.filter(s => !s.hasApplied && !s.applied && ((s.status || "").toLowerCase() === "open" || (s.status || "").toLowerCase() === "active")).length;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="Scholarship"
        breadcrumb={[{ label: "Student Portal" }, { label: "Scholarship" }]}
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
        <StatCard label="Available" value={String(availableCount)} sub="Open to Apply" icon={Award} />
        <StatCard label="Applied" value={String(appliedCount)} sub="My Applications" icon={CheckCircle} />
        <StatCard label="Total Listed" value={String(scholarships.length)} sub="Catalog Count" icon={FileText} />
      </div>

      <SectionCard title="Scholarship Opportunities">
        <table className="w-full">
          <Th cols={["Scholarship Name", "Provider", "Amount", "Eligibility", "Deadline", "Status", "Actions"]} />
          <tbody>
            {scholarships && scholarships.length > 0 ? (
              scholarships.map((s) => {
                const isApplied = Boolean(s.hasApplied || s.applied || s.applicationStatus);
                const displayStatus = isApplied ? (s.applicationStatus || "Applied") : (s.status || "Open");
                const isApplying = applyingId === s.id;

                return (
                  <tr key={s.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 text-sm font-semibold text-slate-900">{s.name}</td>
                    <td className="py-3.5 px-4 text-sm text-slate-600 font-medium">{s.provider}</td>
                    <td className="py-3.5 px-4 text-sm font-bold text-green-700">{s.amount}</td>
                    <td className="py-3.5 px-4 text-sm text-slate-600">{s.eligibility}</td>
                    <td className="py-3.5 px-4 text-sm text-slate-600">{s.deadline}</td>
                    <td className="py-3.5 px-4">
                      <Badge text={displayStatus} />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate("scholarship-details", s)}
                          className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 flex items-center gap-1 transition-colors"
                          title="View Details"
                        >
                          <Eye size={11} /> View
                        </button>
                        {isApplied ? (
                          <span className="text-xs px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 font-semibold flex items-center gap-1">
                            <CheckCircle size={11} /> Applied
                          </span>
                        ) : (
                          <button
                            disabled={isApplying}
                            onClick={(e) => handleApply(s.id, e)}
                            className={`text-xs px-3 py-1.5 rounded-lg text-white hover:opacity-90 flex items-center gap-1 shadow-sm transition-all ${
                              isApplying ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                            style={{ background: NAVY }}
                            title="Apply for Scholarship"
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
                <td colSpan={7} className="py-8 text-center">
                  <EmptyState title="No Scholarships Currently Open" description="Check back soon for upcoming institutional grants and fellowships." />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </SectionCard>
    </div>
  );
}
