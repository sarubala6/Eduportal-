import { useState, useEffect, useMemo } from "react";
import { CheckCircle, Calendar, X, AlertCircle } from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";
import { ExportBtn } from "../../components/common/ExportBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { studentService } from "../../../api/studentService.js";

export function StudentAttendance({ navigate }) {
  const [subjects, setSubjects] = useState([]);
  const [calendar, setCalendar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAttendanceData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [attData, calData] = await Promise.all([
        studentService.getAttendance(),
        studentService.getAttendanceCalendar()
      ]);

      const subList = Array.isArray(attData) ? attData : [];
      setSubjects(subList);

      const heatList = Array.isArray(calData)
        ? calData
        : Array.isArray(calData?.heatmap)
        ? calData.heatmap
        : [];
      setCalendar(heatList);
    } catch (err) {
      console.error("Failed to load student attendance:", err);
      const status = err?.response?.status;
      if (status === 401) {
        setError("Session expired. Please login again.");
      } else if (status === 403) {
        setError("You are not authorized to view this attendance.");
      } else if (status === 404) {
        setError("Attendance records not found.");
      } else {
        setError("Unable to load attendance.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendanceData();
  }, []);

  // Consolidate unique subjects and calculate safe statistics
  const sanitizedSubjects = useMemo(() => {
    const map = new Map();
    subjects.forEach((s) => {
      const subjName = (s.subject || "Subject").trim();
      let attended = Number(s.present ?? s.attended ?? 0);
      let total = Number(s.total ?? 0);

      // Validate: 0 <= attended <= total
      if (attended < 0) attended = 0;
      if (total < 0) total = 0;
      if (attended > total) {
        attended = total;
      }

      if (map.has(subjName)) {
        const prev = map.get(subjName);
        const combinedAtt = prev.attended + attended;
        const combinedTot = prev.total + total;
        const rawPct = combinedTot > 0 ? (combinedAtt / combinedTot) * 100 : 0;
        const pct = Math.min(100, Math.max(0, rawPct));
        map.set(subjName, {
          subject: subjName,
          attended: combinedAtt,
          total: combinedTot,
          absent: Math.max(0, combinedTot - combinedAtt),
          percentage: pct,
          status: pct >= 75 ? "Active" : "Low"
        });
      } else {
        const rawPct = total > 0 ? (attended / total) * 100 : 0;
        const pct = Math.min(100, Math.max(0, rawPct));
        map.set(subjName, {
          subject: subjName,
          attended,
          total,
          absent: Math.max(0, total - attended),
          percentage: pct,
          status: pct >= 75 ? "Active" : "Low"
        });
      }
    });
    return Array.from(map.values());
  }, [subjects]);

  const totalPresent = sanitizedSubjects.reduce((acc, curr) => acc + curr.attended, 0);
  const totalClasses = sanitizedSubjects.reduce((acc, curr) => acc + curr.total, 0);
  const totalAbsent = Math.max(0, totalClasses - totalPresent);
  const overallPercent = totalClasses > 0 ? Math.min(100, Math.max(0, (totalPresent / totalClasses) * 100)).toFixed(1) + "%" : "0.0%";

  if (loading && sanitizedSubjects.length === 0) {
    return <LoadingSpinner message="Loading attendance..." />;
  }

  if (error && sanitizedSubjects.length === 0) {
    return <ErrorState message={error} onRetry={fetchAttendanceData} />;
  }

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="Attendance"
        breadcrumb={[{ label: "Student Portal" }, { label: "Attendance" }]}
        navigate={navigate}
        action={<ExportBtn navigate={navigate} />}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Overall Attendance" value={overallPercent} sub="This Semester" icon={Calendar} />
        <StatCard label="Classes Attended" value={String(totalPresent)} sub="Total Present" icon={CheckCircle} />
        <StatCard label="Classes Missed" value={String(totalAbsent)} sub="Total Absent" icon={X} />
        <StatCard label="Min. Required" value="75%" sub="Threshold" icon={AlertCircle} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <SectionCard title="Subject-Wise Attendance">
            <table className="w-full">
              <Th cols={["Subject", "Attended", "Total", "Percentage", "Status"]} />
              <tbody>
                {sanitizedSubjects.length > 0 ? (
                  sanitizedSubjects.map((s, idx) => {
                    const pct = s.percentage;
                    const displayPct = `${pct.toFixed(1)}%`;
                    const barWidth = `${Math.min(100, Math.max(0, pct))}%`;
                    return (
                      <tr key={s.subject || idx} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="py-3.5 px-4 text-sm font-medium text-slate-900">{s.subject}</td>
                        <td className="py-3.5 px-4 text-sm text-slate-600 font-semibold">{s.attended}</td>
                        <td className="py-3.5 px-4 text-sm text-slate-600 font-semibold">{s.total}</td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden flex-shrink-0">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{
                                  width: barWidth,
                                  background: pct >= 75 ? "#16A34A" : "#DC2626"
                                }}
                              />
                            </div>
                            <span className="text-sm font-semibold text-slate-900">{displayPct}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4"><Badge text={pct >= 75 ? "Active" : "Low"} /></td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-slate-400">No attendance records found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </SectionCard>
        </div>

        <SectionCard title="Monthly Attendance Heatmap">
          <div className="p-5 space-y-4">
            {calendar.length > 0 ? (
              <div className="grid grid-cols-6 gap-2">
                {calendar.map((c, i) => {
                  const st = (c.status || "").toLowerCase();
                  return (
                    <div
                      key={i}
                      title={`${c.date || `Day ${i+1}`}: ${c.status || 'present'}`}
                      className={`h-7 rounded-lg text-[10px] font-bold flex items-center justify-center border ${
                        st === "present"
                          ? "bg-emerald-100 border-emerald-300 text-emerald-800"
                          : st === "absent"
                          ? "bg-rose-100 border-rose-300 text-rose-800"
                          : "bg-slate-100 border-slate-200 text-slate-500"
                      }`}
                    >
                      {i + 1}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-slate-400">
                No monthly attendance log recorded for this month yet.
              </div>
            )}
            <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emerald-500"></span> Present</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-rose-500"></span> Absent</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-slate-300"></span> Holiday</span>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
