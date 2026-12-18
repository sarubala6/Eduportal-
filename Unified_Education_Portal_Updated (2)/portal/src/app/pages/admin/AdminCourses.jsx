import { useState, useEffect, useMemo } from "react";
import {
  BookOpen,
  Plus,
  Edit,
  Trash2,
  Star,
  Layers,
  BookMarked,
  Filter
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

export function AdminCourses({ navigate, courses: coursesProp, openForm, onDelete, onRefresh }) {
  const [coursesList, setCoursesList] = useState(coursesProp || []);
  const [loading, setLoading] = useState(!coursesProp || coursesProp.length === 0);
  const [error, setError] = useState(null);
  const [selectedDept, setSelectedDept] = useState("All Departments");
  const [selectedSem, setSelectedSem] = useState("All Semesters");

  const fetchCourses = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getSubjects();
      if (Array.isArray(data)) {
        setCoursesList(data);
      } else {
        setCoursesList([]);
      }
    } catch (err) {
      console.error("Subject fetch error:", err);
      setError("Unable to load subjects from MySQL.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (coursesProp && Array.isArray(coursesProp) && coursesProp.length > 0) {
      setCoursesList(coursesProp);
    }
  }, [coursesProp]);

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete subject ${name}? This cannot be undone.`)) {
      try {
        await adminService.deleteSubject(id);
        await fetchCourses();
        if (onRefresh) onRefresh();
      } catch (err) {
        alert("Failed to delete subject: " + (err.response?.data?.error || err.message));
      }
    }
  };

  const filteredList = useMemo(() => {
    return coursesList.filter((c) => {
      const deptName = c.department || c.dept || "";
      const semVal = String(c.semester || "");
      const deptMatch = selectedDept === "All Departments" || deptName.toLowerCase().includes(selectedDept.toLowerCase());
      const semMatch = selectedSem === "All Semesters" || semVal === selectedSem || semVal.includes(selectedSem);
      return deptMatch && semMatch;
    });
  }, [coursesList, selectedDept, selectedSem]);

  if (loading && coursesList.length === 0) return <LoadingSpinner message="Loading live subjects from MySQL..." />;
  if (error && coursesList.length === 0) return <ErrorState message={error} onRetry={fetchCourses} />;

  const totalCount = filteredList.length;
  const avgCredits = totalCount > 0 
    ? (filteredList.reduce((acc, c) => acc + (parseInt(c.credits || 0)), 0) / totalCount).toFixed(1)
    : "0.0";

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="Subject Management"
        breadcrumb={[{ label: "Admin Portal" }, { label: "Subject Management" }]}
        navigate={navigate}
        action={<NavyBtn label="Add Subject" icon={Plus} onClick={() => openForm("subject", "add", null)} />}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Subjects" value={String(totalCount)} sub="All Programs" icon={BookOpen} />
        <StatCard label="Departments" value={String(new Set(coursesList.map(c => c.department || c.dept)).size)} sub="Active" icon={BookMarked} />
        <StatCard label="Semesters" value="8" sub="Curriculum" icon={Layers} />
        <StatCard label="Avg. Credits" value={String(avgCredits)} sub="Per Subject" icon={Star} />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-5 flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2 text-slate-500 text-sm font-semibold">
          <Filter size={15} /> Filter Subjects:
        </div>
        <select
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
          className="border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-600"
        >
          <option>All Departments</option>
          <option value="CSE">Computer Science (CSE)</option>
          <option value="ECE">Electronics & Communication (ECE)</option>
          <option value="EEE">Electrical & Electronics (EEE)</option>
          <option value="MECH">Mechanical Engineering (MECH)</option>
          <option value="CIVIL">Civil Engineering (CIVIL)</option>
          <option value="IT">Information Technology (IT)</option>
          <option value="AIDS">Artificial Intelligence (AIDS)</option>
        </select>

        <select
          value={selectedSem}
          onChange={(e) => setSelectedSem(e.target.value)}
          className="border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-600"
        >
          <option>All Semesters</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
            <option key={s} value={String(s)}>Semester {s}</option>
          ))}
        </select>
      </div>

      <SectionCard title={`Subject List (${totalCount})`}>
        <table className="w-full">
          <Th cols={["Subject Code", "Subject Name", "Department", "Credits", "Semester", "Actions"]} />
          <tbody>
            {filteredList && filteredList.length > 0 ? (
              filteredList.map((c) => (
                <tr key={c.id || c.code} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 text-xs font-mono font-bold text-teal-950">{c.code || c.id}</td>
                  <td className="py-3.5 px-4 text-sm font-semibold text-slate-900">{c.name}</td>
                  <td className="py-3.5 px-4 text-sm">
                    <div className="flex flex-wrap gap-1">
                      {((Array.isArray(c.departments) && c.departments.length > 0
                        ? c.departments
                        : (c.department || c.dept || "CSE").split(",").map(d => d.trim()).filter(Boolean)
                      )).map((deptCode, idx) => (
                        <Badge key={idx} text={deptCode} />
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-sm font-bold text-slate-700">{c.credits || 4}</td>
                  <td className="py-3.5 px-4 text-sm text-slate-600">Semester {c.semester || "1"}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex gap-1.5">
                      <button onClick={() => openForm("subject", "edit", c)} className="w-7 h-7 rounded-lg border border-slate-300 hover:bg-slate-50 flex items-center justify-center text-slate-600" title="Edit Subject"><Edit size={12} /></button>
                      <button onClick={() => handleDelete(c.id || c.code, c.name)} className="w-7 h-7 rounded-lg border border-red-200 hover:bg-red-50 flex items-center justify-center text-red-500" title="Delete Subject"><Trash2 size={12} /></button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="py-8 text-center">
                  <EmptyState title="No Subjects Found" description="Add a new subject for this department and semester to get started." />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </SectionCard>
    </div>
  );
}
