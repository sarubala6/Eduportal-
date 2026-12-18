import { useState, useEffect } from "react";
import {
  BarChart2,
  Eye,
  Briefcase,
  Building,
  TrendingUp,
  Plus,
  Edit,
  Trash2
} from "lucide-react";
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
import { adminService } from "../../../api/adminService.js";

export function AdminPlacements({ navigate, openForm, onDelete, onRefresh }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [placements, setPlacements] = useState([]);

  const fetchPlacements = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getPlacements();
      if (Array.isArray(data)) {
        setPlacements(data);
      } else {
        setPlacements([]);
      }
    } catch (err) {
      console.error("Placements fetch error:", err);
      setError("Unable to load placement drives from MySQL.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlacements();
  }, []);

  const handleDelete = async (id, company) => {
    if (onDelete) {
      await onDelete(id, company);
      await fetchPlacements();
      return;
    }
    if (window.confirm(`Delete placement drive for ${company}? This cannot be undone.`)) {
      try {
        await adminService.deletePlacement(id);
        await fetchPlacements();
      } catch (err) {
        alert("Failed to delete placement drive: " + (err.response?.data?.error || err.message));
      }
    }
  };

  if (loading && placements.length === 0) return <LoadingSpinner message="Loading placement drives from MySQL..." />;
  if (error && placements.length === 0) return <ErrorState message={error} onRetry={fetchPlacements} />;

  const upcomingCount = placements.filter(p => (p.status || "").toLowerCase().includes("upcoming")).length;
  const activeCount = placements.filter(p => (p.status || "").toLowerCase().includes("open") || (p.status || "").toLowerCase().includes("active")).length;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr 
        title="Placements" 
        breadcrumb={[{ label: "Admin Portal" }, { label: "Placements" }]} 
        navigate={navigate} 
        action={
          <div className="flex items-center gap-3">
            {openForm && (
              <NavyBtn label="Add Drive" icon={Plus} onClick={() => openForm("placement", "add", null)} />
            )}
            <ExportBtn navigate={navigate} />
          </div>
        } 
      />
      
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Drives" value={String(placements.length)} sub="Active Season" icon={Briefcase} />
        <StatCard label="Upcoming Drives" value={String(upcomingCount)} sub="Scheduled" icon={Building} />
        <StatCard label="Open Applications" value={String(activeCount)} sub="Active Registration" icon={TrendingUp} />
        <StatCard label="Database Status" value="Live" sub="MySQL Synced" icon={BarChart2} />
      </div>

      <SectionCard title={`Placement Drives (${placements.length})`}>
        <table className="w-full">
          <Th cols={["Company", "Role", "Eligible Depts", "Min CGPA", "Salary / Stipend", "Deadline", "Drive Date", "Status", "Actions"]} />
          <tbody>
            {placements && placements.length > 0 ? (
              placements.map((p) => (
                <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 text-sm font-bold text-slate-900">{p.company}</td>
                  <td className="py-3 px-4 text-sm text-slate-700">{p.role}</td>
                  <td className="py-3 px-4 text-sm font-semibold text-teal-800">{p.eligible_departments || p.dept || "CSE, IT"}</td>
                  <td className="py-3 px-4 text-sm text-slate-700">{p.min_cgpa ? p.min_cgpa.toFixed(1) : "7.0"}</td>
                  <td className="py-3 px-4 text-sm font-semibold text-green-700">{p.package_amt || p.package}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{p.deadline || "—"}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{p.date}</td>
                  <td className="py-3 px-4"><Badge text={p.status || "Upcoming"} /></td>
                  <td className="py-3 px-4">
                    <div className="flex gap-1.5">
                      <button onClick={() => navigate("placement-details", p)} className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 flex items-center gap-1" title="View Details">
                        <Eye size={11} /> View
                      </button>
                      {openForm && (
                        <button onClick={() => openForm("placement", "edit", p)} className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 flex items-center gap-1" title="Edit Drive">
                          <Edit size={11} /> Edit
                        </button>
                      )}
                      <button onClick={() => handleDelete(p.id, p.company)} className="w-7 h-7 rounded-lg border border-red-200 hover:bg-red-50 flex items-center justify-center text-red-500" title="Delete Drive">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="py-8 text-center">
                  <EmptyState title="No Placement Drives Found" description="New campus placement drives will appear here once registered." />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </SectionCard>
    </div>
  );
}
