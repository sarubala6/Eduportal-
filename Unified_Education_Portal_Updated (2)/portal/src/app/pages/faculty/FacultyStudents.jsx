import { useState, useEffect, useMemo } from "react";
import {
  Search,
  Eye
} from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";
import { ExportBtn } from "../../components/common/ExportBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { facultyService } from "../../../api/facultyService.js";

export function FacultyStudents({ navigate }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  const fetchStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await facultyService.getStudents();
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load faculty students:", err);
      setError("Failed to fetch students from MySQL: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filtered = useMemo(() => {
    return students.filter((s) => {
      return !search || (s.name && s.name.toLowerCase().includes(search.toLowerCase())) || (s.rollNo && s.rollNo.toLowerCase().includes(search.toLowerCase())) || (s.id && s.id.toLowerCase().includes(search.toLowerCase()));
    });
  }, [students, search]);

  if (loading && students.length === 0) return <LoadingSpinner message="Fetching live student directory from MySQL database..." />;
  if (error && students.length === 0) return <ErrorState message={error} onRetry={fetchStudents} />;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr title="Students" breadcrumb={[{ label: "Faculty Portal" }, { label: "Students" }]} navigate={navigate} action={<ExportBtn navigate={navigate} />} />
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm mb-4 p-4">
        <div className="relative max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            type="text"
            placeholder="Search by name or ID…"
            className="w-full border border-slate-300 rounded-xl pl-9 pr-4 py-2 text-sm outline-none focus:border-teal-500"
          />
        </div>
      </div>
      <SectionCard title={`Student Directory (${filtered.length})`}>
        <table className="w-full">
          <Th cols={["ID", "Name", "Email", "Department", "Year", "CGPA", "Attendance", "Status", "Action"]} />
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id || s.rollNo} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                <td className="py-3 px-4 text-xs font-mono text-slate-500">{s.rollNo || s.id}</td>
                <td className="py-3 px-4 text-sm font-medium text-slate-900">{s.name}</td>
                <td className="py-3 px-4 text-sm text-slate-500">{s.email}</td>
                <td className="py-3 px-4 text-sm text-slate-600">{s.department || s.dept}</td>
                <td className="py-3 px-4 text-sm text-slate-600">{s.year}</td>
                <td className="py-3 px-4 text-sm font-bold text-slate-900">{s.cgpa || s.gpa || "8.50"}</td>
                <td className="py-3 px-4 text-sm text-slate-600">{s.attendance || "90%"}</td>
                <td className="py-3 px-4"><Badge text={s.status || "Active"} /></td>
                <td className="py-3 px-4">
                  <button onClick={() => navigate("student-details", s)} className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 flex items-center gap-1">
                    <Eye size={11} /> View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </SectionCard>
    </div>
  );
}
