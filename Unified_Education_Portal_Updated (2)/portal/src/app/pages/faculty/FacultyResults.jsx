import { useState, useEffect } from "react";
import { Users, BarChart2, CheckCircle, Star } from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";
import { ExportBtn } from "../../components/common/ExportBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { facultyService } from "../../../api/facultyService.js";
import { StudentMarksheetModal } from "./StudentMarksheetModal.jsx";

export function FacultyResults({ navigate }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fetchResults = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await facultyService.getResults();
      setResults(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load faculty results:", err);
      setError("Failed to fetch results from MySQL: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, []);

  if (loading && results.length === 0) return <LoadingSpinner message="Calculating real-time SGPA, CGPA & class results from MySQL..." />;
  if (error && results.length === 0) return <ErrorState message={error} onRetry={fetchResults} />;

  const totalCount = results.length || 1;
  const passCount = results.filter(r => r.status === "Pass" || r.grade !== "RA").length;
  const passRate = `${Math.round((passCount / totalCount) * 100)}%`;
  const avgScore = (results.reduce((acc, r) => acc + parseInt(r.total || 0), 0) / totalCount).toFixed(1);
  const highestScore = Math.max(...results.map(r => parseInt(r.total || 0)), 0);

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="Results & Marksheets"
        breadcrumb={[{ label: "Faculty Portal" }, { label: "Results" }]}
        navigate={navigate}
        action={<ExportBtn navigate={navigate} />}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Students" value={String(totalCount)} sub="Enrolled Roster" icon={Users} />
        <StatCard label="Pass Rate" value={passRate} sub="Current Semester" icon={CheckCircle} />
        <StatCard label="Class Average" value={avgScore} sub="Out of 100" icon={BarChart2} />
        <StatCard label="Highest Score" value={String(highestScore)} sub="Top Performer" icon={Star} />
      </div>

      <SectionCard title="Class Results — Computer Science & Engineering (Click Student to View Marksheet)">
        <table className="w-full">
          <Th cols={["Roll No.", "Student Name", "Total /100", "Grade", "SGPA", "CGPA", "Status"]} />
          <tbody>
            {results.map((s) => (
              <tr
                key={s.id}
                className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors"
                onClick={() => setSelectedStudent(s)}
              >
                <td className="py-3 px-4 text-xs font-mono font-bold text-slate-600">{s.rollNo || s.id}</td>
                <td className="py-3 px-4 text-sm font-semibold text-slate-900">{s.name}</td>
                <td className="py-3 px-4 text-sm font-bold text-slate-900">{s.total}</td>
                <td className="py-3 px-4 font-bold text-teal-950 text-sm">{s.grade}</td>
                <td className="py-3 px-4 text-sm font-mono font-bold text-indigo-700">{s.sgpa}</td>
                <td className="py-3 px-4 text-sm font-mono font-bold text-emerald-700">{s.cgpa}</td>
                <td className="py-3 px-4">
                  <Badge text={s.status || (s.grade !== "RA" ? "Pass" : "Fail")} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </SectionCard>

      {/* Student Result Marksheet Modal */}
      {selectedStudent && (
        <StudentMarksheetModal
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </div>
  );
}
