import { useState, useEffect } from "react";
import { Calendar, Clock, BookOpen, User, RefreshCw, MapPin, Layers } from "lucide-react";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { Badge } from "../../components/common/Badge.jsx";
import { studentService } from "../../../api/studentService.js";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function StudentTimetable({ navigate }) {
  const [timetableData, setTimetableData] = useState([]);
  const [scheduleByDay, setScheduleByDay] = useState({});
  const [summary, setSummary] = useState({ totalWeeklyClasses: 0, subjectsCount: 0, daysCount: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStudentTimetable = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await studentService.getTimetable();
      let rawList = [];
      let byDay = {};

      if (res && res.schedule && typeof res.schedule === "object") {
        byDay = res.schedule;
        rawList = res.timetable || Object.values(byDay).flat();
      } else if (Array.isArray(res)) {
        rawList = res;
        byDay = DAYS.reduce((acc, d) => {
          const matched = rawList.filter(s => (s.day_of_week || s.day || "").toLowerCase() === d.toLowerCase());
          if (matched.length > 0) acc[d] = matched;
          return acc;
        }, {});
      }

      setTimetableData(rawList);
      setScheduleByDay(byDay);

      const uniqueSubjects = new Set(rawList.map(s => s.subject || s.subject_name)).size;
      const activeDays = Object.keys(byDay).filter(d => (byDay[d] || []).length > 0).length;

      setSummary({
        totalWeeklyClasses: rawList.length,
        subjectsCount: uniqueSubjects,
        daysCount: activeDays
      });
    } catch (err) {
      console.error("Failed to fetch student timetable:", err);
      setError("Unable to load timetable from MySQL database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentTimetable();
  }, []);

  if (loading && timetableData.length === 0) return <LoadingSpinner message="Loading your class timetable from database..." />;
  if (error && timetableData.length === 0) return <ErrorState message={error} onRetry={fetchStudentTimetable} />;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }} className="pb-12">
      <PageHdr
        title="Class Timetable"
        breadcrumb={[{ label: "Student Portal" }, { label: "Timetable" }]}
        navigate={navigate}
        action={
          <button
            onClick={fetchStudentTimetable}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all"
          >
            <RefreshCw size={13} /> Refresh Schedule
          </button>
        }
      />

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatCard label="Total Classes/Week" value={String(summary.totalWeeklyClasses)} sub="Scheduled Lecture Slots" icon={Clock} />
        <StatCard label="Active Subjects" value={String(summary.subjectsCount)} sub="Enrolled Courses" icon={BookOpen} />
        <StatCard label="Class Days" value={String(summary.daysCount)} sub="Working Days" icon={Calendar} />
      </div>

      <SectionCard title="Weekly Schedule Overview (Live Database Sync)">
        {timetableData.length > 0 ? (
          <div className="space-y-6">
            {DAYS.map(day => {
              const daySlots = scheduleByDay[day] || [];
              if (daySlots.length === 0) return null;

              return (
                <div key={day} className="border border-slate-200 rounded-2xl p-5 bg-white shadow-sm hover:shadow-md transition-all">
                  <h4 className="text-sm font-bold text-teal-950 uppercase tracking-wider mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                    <span className="flex items-center gap-2">
                      <Calendar size={16} className="text-teal-700" />
                      {day}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                      {daySlots.length} {daySlots.length === 1 ? 'class' : 'classes'}
                    </span>
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {daySlots.map((slot, idx) => (
                      <div key={slot.id || slot.slot_id || idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-teal-50/30 hover:border-teal-200 transition-all group">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-mono font-bold text-teal-800 flex items-center gap-1 bg-white px-2 py-0.5 rounded-md border border-slate-200/60">
                            <Clock size={12} className="text-teal-600" />
                            {slot.start_time && slot.end_time
                              ? `${slot.start_time} - ${slot.end_time}`
                              : (slot.time_slot || slot.time || "09:00 AM - 10:00 AM")}
                          </span>
                          <Badge text={slot.department || "CSE"} />
                        </div>

                        <h5 className="font-bold text-slate-900 text-sm mb-1.5 flex items-start gap-1.5 group-hover:text-teal-900 transition-colors">
                          <BookOpen size={14} className="text-teal-700 shrink-0 mt-0.5" />
                          <span>{slot.subject || slot.subject_name}</span>
                        </h5>

                        {slot.subject_code && (
                          <div className="text-[11px] font-mono text-slate-500 mb-2 pl-5">
                            Code: <span className="font-semibold text-slate-700">{slot.subject_code}</span>
                          </div>
                        )}

                        <div className="pt-2 border-t border-slate-200/50 flex items-center justify-between text-xs text-slate-600 font-medium">
                          <span className="flex items-center gap-1.5">
                            <User size={13} className="text-slate-400" />
                            {slot.faculty_name || slot.faculty_id || "Assigned Faculty"}
                          </span>
                          <span className="flex items-center gap-1 text-[11px] font-bold text-teal-800 bg-white px-2 py-0.5 rounded-md border border-slate-200/60">
                            <MapPin size={11} className="text-teal-600" /> Room {slot.room || "A-101"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 text-center">
            <EmptyState
              title="No Timetable Schedule Found"
              description="Your department & semester timetable has not been published by the academic administrator yet."
            />
          </div>
        )}
      </SectionCard>
    </div>
  );
}
