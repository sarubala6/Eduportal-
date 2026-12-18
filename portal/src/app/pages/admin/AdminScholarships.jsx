import { useState, useEffect } from "react";
import {
  Users,
  FileText,
  Plus,
  Award,
  TrendingUp,
  Edit,
  Trash2
} from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";
import { NavyBtn } from "../../components/common/NavyBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { adminService } from "../../../api/adminService.js";

export function AdminScholarships({ navigate, openForm, onDelete, scholarships: scholarshipsProp, onRefresh }) {
  const [scholarshipList, setScholarshipList] = useState(scholarshipsProp || []);
  const [loading, setLoading] = useState(!scholarshipsProp || scholarshipsProp.length === 0);
  const [error, setError] = useState(null);

  const fetchScholarships = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getScholarships();
      if (Array.isArray(data)) {
        setScholarshipList(data);
      } else {
        setScholarshipList([]);
      }
    } catch (err) {
      console.error("Scholarship fetch error:", err);
      setError("Unable to load scholarships list from MySQL.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScholarships();
  }, []);

  useEffect(() => {
    if (scholarshipsProp && Array.isArray(scholarshipsProp)) {
      setScholarshipList(scholarshipsProp);
    }
  }, [scholarshipsProp]);

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete scholarship ${name}? This cannot be undone.`)) {
      try {
        await adminService.deleteScholarship(id);
        await fetchScholarships();
        if (onRefresh) onRefresh();
      } catch (err) {
        alert("Failed to delete scholarship: " + (err.response?.data?.error || err.message));
      }
    }
  };

  if (loading && scholarshipList.length === 0) return <LoadingSpinner message="Loading scholarships from MySQL..." />;
  if (error && scholarshipList.length === 0) return <ErrorState message={error} onRetry={fetchScholarships} />;

  const activeCount = scholarshipList.filter(s => (s.status || "").toLowerCase() === "active" || (s.status || "").toLowerCase() === "open").length;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="Scholarships"
        breadcrumb={[{ label: "Admin Portal" }, { label: "Scholarships" }]}
        navigate={navigate}
        action={<NavyBtn label="Add Scholarship" icon={Plus} onClick={() => openForm("scholarship", "add", null)} />}
      />

      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Active Scholarships" value={String(activeCount)} sub="Available Now" icon={Award} />
        <StatCard label="Total Catalog" value={String(scholarshipList.length)} sub="Scholarship Programs" icon={FileText} />
        <StatCard label="Status" value="Verified" sub="MySQL Synced" icon={TrendingUp} />
        <StatCard label="Eligible Pool" value="All Programs" sub="Student Base" icon={Users} />
      </div>

      <SectionCard title={`Scholarships Catalog (${scholarshipList.length})`}>
        <table className="w-full">
          <Th cols={["Name", "Provider", "Amount", "Deadline", "Eligibility", "Status", "Actions"]} />
          <tbody>
            {scholarshipList && scholarshipList.length > 0 ? (
              scholarshipList.map((s) => (
                <tr key={s.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 text-sm font-semibold text-slate-900">{s.name}</td>
                  <td className="py-3.5 px-4 text-sm text-slate-700">{s.provider}</td>
                  <td className="py-3.5 px-4 text-sm font-semibold text-green-700">{s.amount}</td>
                  <td className="py-3.5 px-4 text-sm text-slate-600">{s.deadline}</td>
                  <td className="py-3.5 px-4 text-sm text-slate-600">{s.eligibility}</td>
                  <td className="py-3.5 px-4"><Badge text={s.status || "Active"} /></td>
                  <td className="py-3.5 px-4">
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => openForm("scholarship", "edit", s)}
                        className="w-7 h-7 rounded-lg border border-slate-300 hover:bg-slate-50 flex items-center justify-center text-slate-600"
                        title="Edit Scholarship"
                      >
                        <Edit size={12} />
                      </button>
                      <button
                        onClick={() => handleDelete(s.id, s.name)}
                        className="w-7 h-7 rounded-lg border border-red-200 hover:bg-red-50 flex items-center justify-center text-red-500"
                        title="Delete Scholarship"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="py-8 text-center">
                  <EmptyState title="No Scholarships Found" description="Add a new scholarship program to make it available to students." />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </SectionCard>
    </div>
  );
}
