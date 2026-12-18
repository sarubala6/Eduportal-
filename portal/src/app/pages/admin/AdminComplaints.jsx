import { useState, useEffect, useMemo } from "react";
import {
  CheckCircle,
  Eye,
  MessageSquare,
  AlertCircle,
  Clock,
  Search,
  Filter,
  Trash2
} from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";
import { ExportBtn } from "../../components/common/ExportBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { adminService } from "../../../api/adminService.js";

export function AdminComplaints({ navigate }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");

  const fetchComplaints = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getComplaints();
      if (Array.isArray(data)) {
        setComplaints(data);
      } else {
        setComplaints([]);
      }
    } catch (err) {
      console.error("Complaints fetch error:", err);
      setError("Unable to load grievance complaints from MySQL.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const categories = useMemo(() => Array.from(new Set(complaints.map((c) => c.category || c.cat))).filter(Boolean).sort(), [complaints]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await adminService.updateComplaintStatus(id, newStatus);
      await fetchComplaints();
    } catch (err) {
      alert("Failed to update status in MySQL: " + (err.response?.data?.error || err.message));
    }
  };

  const handleDelete = async (id, subject) => {
    if (window.confirm(`Delete complaint: ${subject}? This cannot be undone.`)) {
      try {
        await adminService.deleteComplaint(id);
        await fetchComplaints();
      } catch (err) {
        alert("Failed to delete complaint: " + (err.response?.data?.error || err.message));
      }
    }
  };

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      const searchMatch =
        !search ||
        (c.subject && c.subject.toLowerCase().includes(search.toLowerCase())) ||
        (c.student_name && c.student_name.toLowerCase().includes(search.toLowerCase())) ||
        (c.studentName && c.studentName.toLowerCase().includes(search.toLowerCase())) ||
        (c.id && String(c.id).toLowerCase().includes(search.toLowerCase()));

      const statusMatch = statusFilter === "All Status" || c.status === statusFilter;
      const catMatch = categoryFilter === "All Categories" || (c.category || c.cat) === categoryFilter;

      return searchMatch && statusMatch && catMatch;
    });
  }, [complaints, search, statusFilter, categoryFilter]);

  if (loading && complaints.length === 0) return <LoadingSpinner message="Loading grievance complaints from MySQL..." />;
  if (error && complaints.length === 0) return <ErrorState message={error} onRetry={fetchComplaints} />;

  const openCount = complaints.filter((c) => (c.status || "").toLowerCase() !== "resolved").length;
  const resolvedCount = complaints.filter((c) => (c.status || "").toLowerCase() === "resolved").length;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="Complaints"
        breadcrumb={[{ label: "Admin Portal" }, { label: "Complaints" }]}
        navigate={navigate}
        action={<ExportBtn navigate={navigate} />}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Complaints" value={String(complaints.length)} sub="All Time" icon={MessageSquare} />
        <StatCard label="Open / In Progress" value={String(openCount)} sub="Need Attention" icon={AlertCircle} />
        <StatCard label="Resolved" value={String(resolvedCount)} sub="Closed" icon={CheckCircle} />
        <StatCard label="Response Status" value="Active" sub="Live Sync" icon={Clock} />
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm mb-5 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search complaint by student, subject or ID…"
            className="w-full border border-slate-300 rounded-xl pl-9 pr-4 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={15} className="text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-600 bg-white"
          >
            <option>All Status</option>
            <option>Under Review</option>
            <option>In Progress</option>
            <option>Resolved</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-600 bg-white"
          >
            <option>All Categories</option>
            {categories.map((cat) => (
              <option key={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      <SectionCard title={`Complaint Management (${filtered.length})`}>
        <table className="w-full">
          <Th cols={["ID", "Student", "Subject", "Category", "Date", "Priority", "Status", "Update Status", "Actions"]} />
          <tbody>
            {filtered && filtered.length > 0 ? (
              filtered.map((c) => (
                <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 text-xs font-mono text-slate-500">{c.id}</td>
                  <td className="py-3.5 px-4 text-sm font-semibold text-slate-900">{c.student_name || c.studentName || c.student || "Student"}</td>
                  <td className="py-3.5 px-4 text-sm text-slate-700 font-medium">{c.subject}</td>
                  <td className="py-3.5 px-4 text-sm text-slate-600">{c.category || c.cat}</td>
                  <td className="py-3.5 px-4 text-sm text-slate-600">{c.date}</td>
                  <td className="py-3.5 px-4"><Badge text={c.priority || "Medium"} /></td>
                  <td className="py-3.5 px-4"><Badge text={c.status} /></td>
                  <td className="py-3.5 px-4">
                    <select
                      value={c.status}
                      onChange={(e) => handleStatusChange(c.id, e.target.value)}
                      className="text-xs border border-slate-300 rounded-lg px-2 py-1 outline-none focus:border-teal-600 bg-white"
                    >
                      <option>Under Review</option>
                      <option>In Progress</option>
                      <option>Resolved</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => navigate("complaint-details")}
                        className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 flex items-center gap-1"
                        title="View Details"
                      >
                        <Eye size={11} /> View
                      </button>
                      <button
                        onClick={() => handleDelete(c.id, c.subject)}
                        className="w-7 h-7 rounded-lg border border-red-200 hover:bg-red-50 flex items-center justify-center text-red-500"
                        title="Delete Complaint"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="py-8 text-center">
                  <EmptyState title="No Complaints Found" description="Try adjusting your search or status filters." />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </SectionCard>
    </div>
  );
}
