import { useState, useEffect, useMemo } from "react";
import {
  Users,
  Eye,
  Plus,
  Edit,
  Trash2,
  UserCheck,
  Star,
  User,
  Search,
  Filter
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

export function AdminFaculty({ navigate, openForm, onDelete, faculty: facultyProp, onRefresh }) {
  const [facultyList, setFacultyList] = useState(facultyProp || []);
  const [loading, setLoading] = useState(!facultyProp || facultyProp.length === 0);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("All Departments");
  const [desigFilter, setDesigFilter] = useState("All Designations");

  const fetchFaculty = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getFaculty();
      if (Array.isArray(data)) {
        setFacultyList(data);
      } else {
        setFacultyList([]);
      }
    } catch (err) {
      console.error("Faculty fetch error:", err);
      setError("Unable to load faculty records from MySQL. Please check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, []);

  useEffect(() => {
    if (facultyProp && Array.isArray(facultyProp)) {
      setFacultyList(facultyProp);
    }
  }, [facultyProp]);

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete faculty member ${name}? This cannot be undone.`)) {
      try {
        await adminService.deleteFaculty(id);
        await fetchFaculty();
        if (onRefresh) onRefresh();
      } catch (err) {
        alert("Failed to delete faculty member: " + (err.response?.data?.error || err.message));
      }
    }
  };

  const departments = useMemo(() => Array.from(new Set(facultyList.map((f) => f.department || f.dept))).filter(Boolean).sort(), [facultyList]);
  const designations = useMemo(() => Array.from(new Set(facultyList.map((f) => f.designation))).filter(Boolean).sort(), [facultyList]);

  const filteredFaculty = useMemo(() => {
    return facultyList.filter((f) => {
      const searchMatch = !search || 
        (f.name && f.name.toLowerCase().includes(search.toLowerCase())) || 
        (f.email && f.email.toLowerCase().includes(search.toLowerCase())) || 
        (f.empId && String(f.empId).toLowerCase().includes(search.toLowerCase())) ||
        (f.id && String(f.id).toLowerCase().includes(search.toLowerCase()));
      const deptMatch = deptFilter === "All Departments" || (f.department || f.dept) === deptFilter;
      const desigMatch = desigFilter === "All Designations" || f.designation === desigFilter;
      return searchMatch && deptMatch && desigMatch;
    });
  }, [facultyList, search, deptFilter, desigFilter]);

  if (loading && facultyList.length === 0) return <LoadingSpinner message="Loading live faculty records from MySQL..." />;
  if (error && facultyList.length === 0) return <ErrorState message={error} onRetry={fetchFaculty} />;

  // Purely computed database metrics with zero hardcoded fake fallback counts
  const profCount = facultyList.filter((f) => {
    const d = (f.designation || "").toLowerCase();
    return d.includes("professor") && !d.includes("associate") && !d.includes("assistant");
  }).length;
  const assocCount = facultyList.filter((f) => (f.designation || "").toLowerCase().includes("associate")).length;
  const asstCount = facultyList.filter((f) => (f.designation || "").toLowerCase().includes("assistant")).length;
  const totalCount = facultyList.length;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="Faculty Management"
        breadcrumb={[{ label: "Admin Portal" }, { label: "Faculty" }]}
        navigate={navigate}
        action={
          <div className="flex gap-3">
            <ExportBtn navigate={navigate} />
            <NavyBtn label="Add Faculty" icon={Plus} onClick={() => openForm("faculty", "add", null)} />
          </div>
        }
      />

      {/* Dynamic Statistics directly from live MySQL records */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Faculty" value={String(totalCount)} sub="All Departments" icon={UserCheck} />
        <StatCard label="Professors" value={String(profCount)} sub="Senior Grade" icon={Star} />
        <StatCard label="Assoc. Professors" value={String(assocCount)} sub="Mid Grade" icon={Users} />
        <StatCard label="Asst. Professors" value={String(asstCount)} sub="Junior Grade" icon={User} />
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm mb-5 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search faculty by name, email or employee ID…"
            className="w-full border border-slate-300 rounded-xl pl-9 pr-4 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={15} className="text-slate-400" />
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-600 bg-white"
          >
            <option>All Departments</option>
            {departments.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>

          <select
            value={desigFilter}
            onChange={(e) => setDesigFilter(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-600 bg-white"
          >
            <option>All Designations</option>
            {designations.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      <SectionCard title={`Faculty Records (${filteredFaculty.length})`}>
        <table className="w-full">
          <Th cols={["Emp ID / ID", "Name", "Email", "Department", "Designation", "Experience", "Status", "Actions"]} />
          <tbody>
            {filteredFaculty && filteredFaculty.length > 0 ? (
              filteredFaculty.map((f) => (
                <tr key={f.id || f.empId} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 text-xs font-mono text-slate-500">{f.empId || f.id}</td>
                  <td className="py-3 px-4 text-sm font-semibold text-slate-900">{f.name}</td>
                  <td className="py-3 px-4 text-sm text-slate-500">{f.email}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{f.department || f.dept}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{f.designation}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{f.experience || "—"}</td>
                  <td className="py-3 px-4"><Badge text={f.status || "Active"} /></td>
                  <td className="py-3 px-4">
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => navigate("faculty-details", f)}
                        className="w-7 h-7 rounded-lg border border-slate-300 hover:bg-slate-50 flex items-center justify-center text-slate-600"
                        title="View Details"
                      >
                        <Eye size={12} />
                      </button>
                      <button
                        onClick={() => openForm("faculty", "edit", f)}
                        className="w-7 h-7 rounded-lg border border-slate-300 hover:bg-slate-50 flex items-center justify-center text-slate-600"
                        title="Edit Faculty"
                      >
                        <Edit size={12} />
                      </button>
                      <button
                        onClick={() => handleDelete(f.id || f.empId, f.name)}
                        className="w-7 h-7 rounded-lg border border-red-200 hover:bg-red-50 flex items-center justify-center text-red-500"
                        title="Delete Faculty"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="py-8 text-center">
                  <EmptyState title="No Faculty Records Found" description="Try adjusting your search query or designation filter, or add a new faculty member." />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </SectionCard>
    </div>
  );
}
