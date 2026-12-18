import { useState, useEffect } from "react";
import { ExportBtn } from "../../components/common/ExportBtn.jsx";
import { NavyBtn } from "../../components/common/NavyBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { facultyService } from "../../../api/facultyService.js";
import { studentService } from "../../../api/studentService.js";
import { NAVY } from "../../data/mockData.jsx";

export function FacultyAttendance({ navigate, showToast }) {
  const [classPeriods, setClassPeriods] = useState([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState("");
  const [students, setStudents] = useState([]);
  const [summaryList, setSummaryList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [records, setRecords] = useState({});

  useEffect(() => {
    facultyService.getTodayClasses()
      .then(periods => {
        const list = Array.isArray(periods) ? periods : [];
        setClassPeriods(list);
        if (list.length > 0) {
          setSelectedPeriodId(String(list[0].id));
        }
      })
      .catch(err => console.error("Error fetching class periods:", err));
  }, []);

  const currentPeriod = classPeriods.find((p) => String(p.id) === String(selectedPeriodId)) || classPeriods[0] || {
    id: "default",
    time: "09:00 AM - 10:00 AM",
    subject: "Data Structures",
    batch: "CSE 2nd Year"
  };

  const fetchAttendanceRoster = async () => {
    setLoading(true);
    try {
      const [roster, summary] = await Promise.all([
        facultyService.getAttendanceSessions(currentPeriod.subject, "2026-07-01"),
        studentService.getAttendanceSummary()
      ]);

      const studentRoster = Array.isArray(roster) ? roster : [];
      setStudents(studentRoster);
      const initialMap = {};
      studentRoster.forEach((s) => {
        const key = s.rollNo || s.id;
        if (s.status === "Present" || s.present === true) {
          initialMap[key] = true;
        } else if (s.status === "Absent" || s.present === false) {
          initialMap[key] = false;
        } else {
          initialMap[key] = null; // Unmarked default
        }
      });
      setRecords(initialMap);

      if (Array.isArray(summary)) {
        setSummaryList(summary);
      }
    } catch (err) {
      console.error("Failed to load faculty attendance session:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentPeriod) {
      fetchAttendanceRoster();
    }
  }, [selectedPeriodId]);

  const setStatus = (studentId, present) => {
    setRecords((r) => ({ ...r, [studentId]: present }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        period: currentPeriod.id,
        subject: currentPeriod.subject,
        batch: currentPeriod.batch,
        date: "2026-07-01",
        records
      };
      await facultyService.markAttendance(payload);
      const presentCount = Object.values(records).filter(v => v === true).length;
      showToast?.(`Attendance saved cleanly for ${currentPeriod.subject} — ${presentCount}/${students.length} present`);
      await fetchAttendanceRoster();
    } catch {
      alert("Failed to save attendance.");
    } finally {
      setSaving(false);
    }
  };

  if (loading && students.length === 0) return <LoadingSpinner message="Loading class attendance roster from API..." />;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr title="Attendance Management" breadcrumb={[{ label: "Faculty Portal" }, { label: "Attendance" }]} navigate={navigate} action={<ExportBtn navigate={navigate} />} />
      
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 mb-5 flex items-center gap-3">
        <label className="text-sm font-semibold text-slate-700 whitespace-nowrap">Class Period:</label>
        {classPeriods.length > 0 ? (
          <select
            value={selectedPeriodId}
            onChange={(e) => setSelectedPeriodId(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-teal-500 flex-1 max-w-md"
          >
            {classPeriods.map((p) => (
              <option key={p.id} value={p.id}>
                {p.time || "09:00 AM"} · {p.subject} ({p.batch})
              </option>
            ))}
          </select>
        ) : (
          <div className="text-sm text-slate-500 italic">
            No class periods assigned by HOD yet. Showing default roster for {currentPeriod.subject}.
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <SectionCard title={`Mark Attendance — ${currentPeriod.subject} (${currentPeriod.batch})`} action={<NavyBtn label={saving ? "Saving..." : "Save Attendance"} onClick={handleSave} />}>
            <table className="w-full">
              <Th cols={["Roll No.", "Student Name", "Attendance Status"]} />
              <tbody>
                {students.map((s) => {
                  const sKey = s.rollNo || s.id;
                  const statusVal = records[sKey];
                  const isPresentSelected = statusVal === true;
                  const isAbsentSelected = statusVal === false;

                  return (
                    <tr key={sKey} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3 px-4 text-sm font-mono text-slate-500">{sKey}</td>
                      <td className="py-3 px-4 text-sm font-medium text-slate-900">{s.name}</td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => setStatus(sKey, true)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                              isPresentSelected
                                ? "bg-emerald-600 border-emerald-600 text-white shadow-sm"
                                : "border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-emerald-700 bg-white"
                            }`}
                          >
                            Present
                          </button>
                          <button
                            onClick={() => setStatus(sKey, false)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                              isAbsentSelected
                                ? "bg-red-600 border-red-600 text-white shadow-sm"
                                : "border-slate-200 text-slate-600 hover:border-red-300 hover:text-red-700 bg-white"
                            }`}
                          >
                            Absent
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </SectionCard>
        </div>
        <SectionCard title="Attendance Summary">
          <div className="p-4 space-y-4">
            {summaryList.slice(0, 4).map((s) => {
              const pct = s.percentage != null ? Math.min(100, Math.max(0, Number(s.percentage))) : 0;
              const displayPct = `${Number.isInteger(pct) ? pct : pct.toFixed(1)}%`;
              return (
                <div key={s.subject}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-slate-700 font-medium truncate">{s.subject}</span>
                    <span className="font-bold text-slate-900 flex-shrink-0 ml-2">{displayPct}</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, background: pct >= 75 ? NAVY : "#DC2626" }} />
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">{s.attended}/{s.total} classes ({Math.max(0, s.total - s.attended)} missed)</div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
