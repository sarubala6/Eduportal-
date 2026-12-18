import { useState, useEffect } from "react";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { hodService } from "../../../api/hodService.js";

export function HodStudentList({ navigate }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await hodService.getStudents();
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching department students:", err);
      setError("Unable to load department student list.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  if (loading) return <LoadingSpinner message="Loading Department Students..." />;
  if (error) return <ErrorState message={error} onRetry={fetchStudents} />;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr title="Department Student Overview" breadcrumb={[{ label: "HOD Portal" }, { label: "Enrolled Students" }]} navigate={navigate} />

      <SectionCard title="Students Enrolled in Your Department">
        <table className="w-full">
          <Th cols={["Roll No / ID", "Student Name", "Email Address", "Department", "Year", "CGPA / GPA"]} />
          <tbody>
            {students.length > 0 ? (
              students.map((s) => (
                <tr key={s.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3 px-4 text-sm font-semibold text-teal-950">{s.rollNo || s.id}</td>
                  <td className="py-3 px-4 text-sm font-medium text-slate-900">{s.name}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{s.email}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{s.dept || s.department || "Computer Science"}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{s.year || "3rd Year"}</td>
                  <td className="py-3 px-4 text-sm font-bold text-teal-900">{s.cgpa || s.gpa || "N/A"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="py-6 text-center text-xs text-slate-400">
                  No students found for your department.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </SectionCard>
    </div>
  );
}
