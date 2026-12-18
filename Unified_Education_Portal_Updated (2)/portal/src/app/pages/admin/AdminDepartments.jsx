import { useState, useEffect, useMemo } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Building2,
  Users,
  GraduationCap
} from "lucide-react";
import { NavyBtn } from "../../components/common/NavyBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { adminService } from "../../../api/adminService.js";

export function AdminDepartments({ navigate, openForm, onDelete, departments: departmentsProp, onRefresh }) {
  const [departments, setDepartments] = useState(departmentsProp || []);
  const [loading, setLoading] = useState(!departmentsProp || departmentsProp.length === 0);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  const fetchDepartments = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getDepartments();
      if (Array.isArray(data)) {
        setDepartments(data);
      } else {
        setDepartments([]);
      }
    } catch (err) {
      console.error("Department fetch error:", err);
      setError("Unable to load departments list from MySQL.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    if (departmentsProp && Array.isArray(departmentsProp)) {
      setDepartments(departmentsProp);
    }
  }, [departmentsProp]);

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete department ${name}? This cannot be undone.`)) {
      try {
        await adminService.deleteDepartment(id);
        await fetchDepartments();
        if (onRefresh) onRefresh();
      } catch (err) {
        alert("Failed to delete department: " + (err.response?.data?.error || err.message));
      }
    }
  };

  const filtered = useMemo(() => {
    return departments.filter((d) => {
      return !search || 
        (d.name && d.name.toLowerCase().includes(search.toLowerCase())) || 
        (d.code && d.code.toLowerCase().includes(search.toLowerCase())) || 
        (d.hod && d.hod.toLowerCase().includes(search.toLowerCase()));
    });
  }, [departments, search]);

  if (loading && departments.length === 0) return <LoadingSpinner message="Loading academic departments from MySQL..." />;
  if (error && departments.length === 0) return <ErrorState message={error} onRetry={fetchDepartments} />;

  // Purely computed database statistics
  const totalFacultyCount = departments.reduce((acc, d) => acc + (parseInt(d.totalFaculty || d.faculty || 0)), 0);
  const totalStudentsCount = departments.reduce((acc, d) => acc + (parseInt(d.totalStudents || d.students || 0)), 0);

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="Departments"
        breadcrumb={[{ label: "Admin Portal" }, { label: "Departments" }]}
        navigate={navigate}
        action={<NavyBtn label="Add Department" icon={Plus} onClick={() => openForm("department", "add", null)} />}
      />

      <div className="grid grid-cols-3 gap-4 mb-5">
        <StatCard label="Total Departments" value={String(departments.length)} sub="Active Faculties" icon={Building2} />
        <StatCard label="Total Faculty" value={String(totalFacultyCount)} sub="Assigned" icon={Users} />
        <StatCard label="Total Enrolled" value={String(totalStudentsCount)} sub="Students" icon={GraduationCap} />
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm mb-5 p-4 flex items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search department name, code or HoD…"
            className="w-full border border-slate-300 rounded-xl pl-9 pr-4 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 transition-all"
          />
        </div>
      </div>

      <SectionCard title={`Department List (${filtered.length})`}>
        <table className="w-full">
          <Th cols={["Code", "Department Name", "HoD", "Faculty", "Students", "Courses", "Actions"]} />
          <tbody>
            {filtered && filtered.length > 0 ? (
              filtered.map((d) => (
                <tr key={d.id || d.code} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-mono text-xs font-bold text-teal-950 bg-teal-50 px-2 py-1 rounded-lg">
                      {d.code}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-sm font-semibold text-slate-900">{d.name}</td>
                  <td className="py-3.5 px-4 text-sm text-slate-600">{d.hod}</td>
                  <td className="py-3.5 px-4 text-sm font-semibold text-slate-700">{d.totalFaculty || d.faculty || 0}</td>
                  <td className="py-3.5 px-4 text-sm font-semibold text-slate-700">{d.totalStudents || d.students || 0}</td>
                  <td className="py-3.5 px-4 text-sm font-semibold text-slate-700">{d.courses || 0}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => openForm("department", "edit", d)}
                        className="w-7 h-7 rounded-lg border border-slate-300 hover:bg-slate-50 flex items-center justify-center text-slate-600"
                        title="Edit Department"
                      >
                        <Edit size={12} />
                      </button>
                      <button
                        onClick={() => handleDelete(d.id || d.code, d.name)}
                        className="w-7 h-7 rounded-lg border border-red-200 hover:bg-red-50 flex items-center justify-center text-red-500"
                        title="Delete Department"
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
                  <EmptyState title="No Departments Found" description="Try clearing your search query or add a new department." />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </SectionCard>
    </div>
  );
}
