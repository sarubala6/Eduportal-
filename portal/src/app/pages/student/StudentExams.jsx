import { useState, useEffect } from "react";
import { Badge } from "../../components/common/Badge.jsx";
import { ExportBtn } from "../../components/common/ExportBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { studentService } from "../../../api/studentService.js";
import { Download, FileText } from "lucide-react";

export function StudentExams({ navigate }) {
  const [schedule, setSchedule] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchExamData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [schedData, resData] = await Promise.all([
        studentService.getExamSchedule(),
        studentService.getExamResults()
      ]);

      // Deduplicate Upcoming Exams Schedule
      const rawSched = Array.isArray(schedData) ? schedData : [];
      const schedMap = new Map();
      rawSched.forEach((e) => {
        const key = `${(e.subject || e.title || "Subject").trim()}_${e.date}_${e.time}`;
        if (!schedMap.has(key)) {
          schedMap.set(key, e);
        }
      });
      setSchedule(Array.from(schedMap.values()));

      // Deduplicate Past Exam Results (Every subject appears ONLY ONCE)
      const rawRes = Array.isArray(resData) ? resData : [];
      const resMap = new Map();
      rawRes.forEach((r) => {
        const subjKey = (r.subject || r.course_name || r.course_code || "Subject").trim();
        if (!resMap.has(subjKey)) {
          resMap.set(subjKey, r);
        }
      });
      setResults(Array.from(resMap.values()));

    } catch (err) {
      console.error("Failed to load student exam data:", err);
      setError("Unable to load exam schedules and results from database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExamData();
  }, []);

  if (loading) return <LoadingSpinner message="Loading exam schedule and results from MySQL..." />;
  if (error) return <ErrorState message={error} onRetry={fetchExamData} />;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="Exams & Marksheet"
        breadcrumb={[{ label: "Student Portal" }, { label: "Exams" }]}
        navigate={navigate}
        action={<ExportBtn navigate={navigate} />}
      />

      <div className="space-y-5">
        <SectionCard title="Upcoming Exams Schedule">
          <table className="w-full">
            <Th cols={["Subject", "Date", "Time", "Room", "Type"]} />
            <tbody>
              {schedule && schedule.length > 0 ? (
                schedule.map((e, idx) => (
                  <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3.5 px-4 text-sm font-medium text-slate-900">{e.subject}</td>
                    <td className="py-3.5 px-4 text-sm text-slate-600">{e.date}</td>
                    <td className="py-3.5 px-4 text-sm text-slate-600">{e.time}</td>
                    <td className="py-3.5 px-4 text-sm text-slate-600">{e.room}</td>
                    <td className="py-3.5 px-4"><Badge text={e.examType || "End-Sem"} /></td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-xs text-slate-400">
                    No upcoming exams scheduled in the database.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </SectionCard>

        <SectionCard
          title="Past Exam Results & Statement of Marks"
          action={
            <button onClick={() => navigate("export-pdf")} className="text-xs px-3.5 py-2 rounded-xl bg-teal-950 text-white font-semibold hover:opacity-90 flex items-center gap-2 shadow-sm">
              <Download size={13} />
              Download Full Grade Sheet PDF
            </button>
          }
        >
          <table className="w-full">
            <Th cols={["Subject", "Semester", "Total Marks", "Grade", "SGPA", "CGPA", "Download"]} />
            <tbody>
              {results && results.length > 0 ? (
                results.map((r, idx) => (
                  <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 text-sm font-medium text-slate-900">{r.subject || r.course_name || r.course_code}</td>
                    <td className="py-3.5 px-4 text-sm text-slate-600">
                      {r.semester ? `Semester ${r.semester}` : "Semester 1"}
                    </td>
                    <td className="py-3.5 px-4 text-sm font-bold text-slate-900">
                      {r.total !== null && r.total !== undefined ? `${r.total}/100` : <span className="text-slate-400 font-normal italic">Not Entered</span>}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-indigo-700 text-sm">
                      {r.grade ? r.grade : <span className="text-slate-400 font-normal italic">Not Entered</span>}
                    </td>
                    <td className="py-3.5 px-4 text-sm font-semibold text-slate-700">
                      {r.sgpa ? r.sgpa : "N/A"}
                    </td>
                    <td className="py-3.5 px-4 text-sm font-bold text-emerald-700">
                      {r.cgpa ? r.cgpa : "N/A"}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => navigate("export-pdf")}
                        className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 hover:border-teal-700 hover:bg-teal-50 text-teal-950 font-semibold flex items-center gap-1.5 transition-all"
                        title="Download Marksheet PDF"
                      >
                        <FileText size={12} className="text-teal-700" />
                        Download PDF
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-xs text-slate-400">
                    No subjects have been added for your semester yet. Contact your administrator.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </SectionCard>
      </div>
    </div>
  );
}
