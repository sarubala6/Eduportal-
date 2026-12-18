import { useState, useEffect } from "react";
import { Calendar, Clock, BookOpen, Layers, Users, RefreshCw } from "lucide-react";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { Badge } from "../../components/common/Badge.jsx";
import { facultyService } from "../../../api/facultyService.js";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function FacultyTimetable({ navigate }) {
  const [timetable, setTimetable] = useState([]);
  const [summary, setSummary] = useState({ total_weekly_classes: 0, departments_taught: 0, subjects_taught: 0 });
  const [schedule, setSchedule] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchFacultyTimetable = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await facultyService.getFacultyTimetable();
      if (res && res.schedule && typeof res.schedule === "object") {
        setSchedule(res.schedule);
        setSummary(res.summary || { total_weekly_classes: 0, departments_taught: 0, subjects_taught: 0 });
        const allList = res.timetable || Object.values(res.schedule).flat();
        setTimetable(allList);
      } else if (Array.isArray(res)) {
        setTimetable(res);
        setSummary({
          total_weekly_classes: res.length,
          departments_taught: new Set(res.map(t => t.department)).size,
          subjects_taught: new Set(res.map(t => t.subject)).size
        });
        const grouped = {};
        DAYS.forEach(day => {
          const match = res.filter(s => (s.day_of_week || "").toLowerCase() === day.toLowerCase());
          if (match.length > 0) grouped[day] = match;
        });
        setSchedule(grouped);
      } else {
        setTimetable([]);
        setSummary({ total_weekly_classes: 0, departments_taught: 0, subjects_taught: 0 });
        setSchedule({});
      }
    } catch (err) {
      console.error("Failed to fetch faculty timetable:", err);
      setError("Failed to load timetable. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFacultyTimetable();
  }, []);

  if (loading && timetable.length === 0) return <LoadingSpinner message="Loading your assigned timetable..." />;

  const activeDays = Object.keys(schedule).filter(day => (schedule[day] || []).length > 0);
  const hasNoSchedule = activeDays.length === 0;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="My Weekly Timetable"
        breadcrumb={[{ label: "Faculty Portal" }, { label: "My Timetable" }]}
        navigate={navigate}
        action={
          <button
            onClick={fetchFacultyTimetable}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all"
          >
            <RefreshCw size={13} /> Refresh Schedule
          </button>
        }
      />

      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between text-xs font-semibold text-rose-700">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} className="text-rose-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchFacultyTimetable}
            className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs shadow-2xs"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <BookOpen size={20} />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{summary?.total_weekly_classes ?? 0}</div>
            <div className="text-xs font-semibold text-slate-500">Total Weekly Classes</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
            <Layers size={20} />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{summary?.departments_taught ?? 0}</div>
            <div className="text-xs font-semibold text-slate-500">Departments Taught</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
            <Calendar size={20} />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{summary?.subjects_taught ?? 0}</div>
            <div className="text-xs font-semibold text-slate-500">Subjects Taught</div>
          </div>
        </div>
      </div>

      <SectionCard title="Assigned Classes Schedule">
        {!hasNoSchedule ? (
          <div className="space-y-6">
            {DAYS.map(day => {
              const daySlots = schedule[day] || [];
              if (daySlots.length === 0) return null;

              return (
                <div key={day} className="border border-slate-200 rounded-2xl p-5 bg-white shadow-sm">
                  <h4 className="text-sm font-bold text-teal-950 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Calendar size={16} className="text-teal-700" />
                    {day.toUpperCase()} ({daySlots.length} {daySlots.length === 1 ? "CLASS" : "CLASSES"})
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {daySlots.map(slot => (
                      <div
                        key={slot.slot_id || slot.id}
                        onClick={() => navigate && navigate("faculty-classes", slot)}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition-all cursor-pointer shadow-2xs hover:shadow-xs"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-mono font-bold text-teal-800 flex items-center gap-1">
                            <Clock size={12} /> {slot.start_time} - {slot.end_time}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 font-bold text-[10px]">
                            {slot.department || "IT"}
                          </span>
                        </div>
                        <h5 className="font-bold text-slate-900 text-sm mb-1">
                          {slot.subject_code ? `${slot.subject_code} - ` : ""}{slot.subject_name || slot.subject}
                        </h5>
                        <div className="flex items-center gap-2 text-xs text-slate-600 font-bold mt-2">
                          <span className="px-2 py-0.5 rounded bg-teal-100/80 text-teal-800">Sec {slot.section || "A"}</span>
                          <span>•</span>
                          <span className="px-2 py-0.5 rounded bg-slate-200/80 text-slate-800">Room {slot.room || "A-101"}</span>
                          <span>•</span>
                          <span>Year {slot.year || slot.year_of_study || 1}, Sem {slot.semester || 1}</span>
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
              title="No classes scheduled yet"
              description="Your timetable will appear here once the admin assigns your schedule."
            />
          </div>
        )}
      </SectionCard>
    </div>
  );
}
