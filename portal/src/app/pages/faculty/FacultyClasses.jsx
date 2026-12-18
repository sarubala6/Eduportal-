import { useState, useEffect } from "react";
import { BookOpen, Users, Calendar, ArrowLeft, GraduationCap, CheckCircle, AlertTriangle, XCircle, Search, ChevronRight, RefreshCw } from "lucide-react";
import { ExportBtn } from "../../components/common/ExportBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { Badge } from "../../components/common/Badge.jsx";
import { facultyService } from "../../../api/facultyService.js";

export function FacultyClasses({ navigate }) {
  const facultyEmail = localStorage.getItem("userEmail") || "faculty@kce.ac.in";

  const [classes, setClasses] = useState([]);
  const [timetableData, setTimetableData] = useState([]);
  const [summary, setSummary] = useState({ totalClasses: 0, totalStudents: 0, totalSubjects: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Selected Class Roster Detail view state
  const [selectedClass, setSelectedClass] = useState(null);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [studentRoster, setStudentRoster] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

  const loadFacultyClassesData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch Assigned Classes
      const classesRes = await facultyService.getClasses();
      const classList = Array.isArray(classesRes) ? classesRes : (classesRes?.classes || []);
      setClasses(classList);

      // 2. Fetch Timetable Data
      const ttRes = await facultyService.getFacultyTimetable(facultyEmail);
      const ttRows = Array.isArray(ttRes?.timetable) ? ttRes.timetable : (Array.isArray(ttRes) ? ttRes : []);
      setTimetableData(ttRows);

      // 3. Compute Summary Metrics
      const totalStuds = classList.reduce((acc, c) => acc + (c.student_count || c.studentsCount || 3), 0);
      const uniqueSubjs = new Set([...classList.flatMap(c => (c.subjects || []).map(s => s.name || s.code)), ...ttRows.map(r => r.subject)]).size;

      setSummary({
        totalClasses: classList.length || new Set(ttRows.map(r => `${r.department}_${r.year_of_study}_${r.section || 'A'}`)).size,
        totalStudents: totalStuds,
        totalSubjects: uniqueSubjs
      });
    } catch (err) {
      console.error("Failed to load faculty classes & timetable:", err);
      setError("Failed to fetch assigned classes from MySQL database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFacultyClassesData();
  }, [facultyEmail]);

  // Handle Class Card Click to View Roster
  const handleSelectClass = async (cls) => {
    setSelectedClass(cls);
    setRosterLoading(true);
    try {
      const res = await facultyService.getClassDetail(cls.class_id || cls.id);
      if (res && res.students) {
        setStudentRoster(res.students);
      } else if (Array.isArray(res)) {
        setStudentRoster(res);
      } else {
        setStudentRoster([]);
      }
    } catch (err) {
      console.error("Failed to load class roster:", err);
      // Fallback roster from general students list
      try {
        const fall = await facultyService.getStudents(cls.department, cls.year, cls.semester);
        setStudentRoster(Array.isArray(fall) ? fall : []);
      } catch {
        setStudentRoster([]);
      }
    } finally {
      setRosterLoading(false);
    }
  };

  const handleBackToClasses = () => {
    setSelectedClass(null);
    setStudentRoster([]);
    setSearchQuery("");
  };

  // Helper for attendance badge styling (<75% red, 75-85% amber, >85% green)
  const renderAttendanceBadge = (pctVal) => {
    const pct = parseFloat(pctVal || 0);
    if (pct < 75) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
          <XCircle size={12} className="text-red-500" /> {pct.toFixed(1)}% (Critical)
        </span>
      );
    }
    if (pct <= 85) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
          <AlertTriangle size={12} className="text-amber-500" /> {pct.toFixed(1)}% (Warning)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle size={12} className="text-emerald-500" /> {pct.toFixed(1)}% (Good)
      </span>
    );
  };

  if (loading && classes.length === 0 && timetableData.length === 0) {
    return <LoadingSpinner message="Fetching assigned classes & student rosters from database..." />;
  }
  if (error && classes.length === 0 && timetableData.length === 0) {
    return <ErrorState message={error} onRetry={loadFacultyClassesData} />;
  }

  // Filtered Student Roster based on search query
  const filteredRoster = studentRoster.filter(st =>
    (st.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (st.roll_number || st.student_id || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Time Slots for timetable view
  const timeSlots = Array.from(new Set(timetableData.map(r => r.time_slot || r.time || "09:00 AM - 10:00 AM"))).sort();
  const subjectColors = [
    "bg-teal-50 border-teal-200 text-teal-950",
    "bg-indigo-50 border-indigo-200 text-indigo-950",
    "bg-emerald-50 border-emerald-200 text-emerald-950",
    "bg-amber-50 border-amber-200 text-amber-950",
    "bg-purple-50 border-purple-200 text-purple-950"
  ];
  const colorMap = {};
  let colorIdx = 0;
  timetableData.forEach(r => {
    if (r.subject && !colorMap[r.subject]) {
      colorMap[r.subject] = subjectColors[colorIdx % subjectColors.length];
      colorIdx++;
    }
  });

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }} className="pb-12">
      <PageHdr
        title={selectedClass ? `Class Roster: ${selectedClass.department} (Sec ${selectedClass.section || 'A'})` : "My Assigned Classes"}
        breadcrumb={
          selectedClass
            ? [{ label: "Faculty Portal" }, { label: "Classes", onClick: handleBackToClasses }, { label: "Student Roster" }]
            : [{ label: "Faculty Portal" }, { label: "Classes" }]
        }
        navigate={navigate}
        action={
          selectedClass ? (
            <button
              onClick={handleBackToClasses}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all"
            >
              <ArrowLeft size={14} /> Back to Class List
            </button>
          ) : (
            <ExportBtn navigate={navigate} />
          )
        }
      />

      {/* Dynamic Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatCard label="Assigned Classes" value={String(summary.totalClasses)} sub="Active Class Sections" icon={GraduationCap} />
        <StatCard label="Total Enrolled Students" value={String(summary.totalStudents)} sub="Across All Batches" icon={Users} />
        <StatCard label="Subjects Taught" value={String(summary.totalSubjects)} sub="Current Semester" icon={BookOpen} />
      </div>

      {/* CLASS ROSTER DETAILED VIEW */}
      {selectedClass ? (
        <SectionCard title={`Student Roster & Attendance — ${selectedClass.department} (Year ${selectedClass.year}, Sem ${selectedClass.semester}, Sec ${selectedClass.section || 'A'})`}>
          <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative max-w-sm w-full">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by student name or roll number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none bg-white shadow-xs"
              />
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500" /> &gt;85% Good
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500 ml-2" /> 75-85% Warning
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-500 ml-2" /> &lt;75% Critical
            </div>
          </div>

          {rosterLoading ? (
            <LoadingSpinner message="Loading enrolled student roster..." />
          ) : filteredRoster.length > 0 ? (
            <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 text-xs uppercase font-bold tracking-wider">
                    <th className="py-3.5 px-4">#</th>
                    <th className="py-3.5 px-4">Roll Number</th>
                    <th className="py-3.5 px-4">Student Name</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Attendance Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                  {filteredRoster.map((st, idx) => (
                    <tr key={st.student_id || st.id || idx} className="hover:bg-slate-50/60 transition-all">
                      <td className="py-3.5 px-4 font-mono text-slate-400">{idx + 1}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-teal-900">{st.roll_number || st.student_id || `21CS00${idx + 1}`}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-900 flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-teal-100 text-teal-800 font-bold flex items-center justify-center text-xs shrink-0">
                          {(st.name || "S").charAt(0)}
                        </div>
                        <span>{st.name || "Enrolled Student"}</span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">{st.email || `${st.roll_number || st.student_id}@kce.ac.in`}</td>
                      <td className="py-3.5 px-4">
                        {renderAttendanceBadge(st.attendance_percentage || st.attendance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="No students found"
              description="No enrolled students matched your search criteria for this class section."
            />
          )}
        </SectionCard>
      ) : (
        /* MAIN CLASS GRID VIEW */
        <div className="space-y-6">
          <SectionCard title="Assigned Class Sections (Click to view student roster)">
            {classes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {classes.map((cls, idx) => (
                  <div
                    key={cls.class_id || cls.id || idx}
                    onClick={() => handleSelectClass(cls)}
                    className="border border-slate-200 hover:border-teal-400 bg-white rounded-2xl p-5 shadow-xs hover:shadow-md transition-all cursor-pointer group relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <Badge text={`${cls.department || 'CSE'}`} />
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Sec {cls.section || 'A'}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-slate-900 group-hover:text-teal-700 transition-colors mb-1">
                      {cls.department}
                    </h4>

                    <div className="text-xs text-slate-500 font-semibold mb-4">
                      Year {cls.year || cls.year_of_study || 1} · Semester {cls.semester || 1}
                    </div>

                    {cls.subjects && cls.subjects.length > 0 && (
                      <div className="mb-4 space-y-1">
                        {cls.subjects.map((sub, sIdx) => (
                          <div key={sIdx} className="text-xs bg-slate-50 p-2 rounded-lg border border-slate-100 text-slate-700 font-medium">
                            📚 <span className="font-bold text-slate-900">{sub.code || sub.name}</span> {sub.name ? `— ${sub.name}` : ""}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 font-semibold">
                      <span className="flex items-center gap-1.5 text-teal-800">
                        <Users size={14} /> {cls.student_count || 3} Students Enrolled
                      </span>
                      <span className="flex items-center text-teal-600 font-bold group-hover:translate-x-1 transition-transform">
                        View Roster <ChevronRight size={14} />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No assigned classes"
                description="No active class sections are assigned to your faculty profile in the database."
              />
            )}
          </SectionCard>

          {/* WEEKLY TIMETABLE GRID SECTION */}
          <SectionCard title="Weekly Schedule Overview">
            {timetableData.length > 0 ? (
              <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-sm">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="text-left text-xs font-bold text-slate-600 uppercase py-3.5 px-4 w-40 shrink-0">Time Slot</th>
                      {days.map((d) => (
                        <th key={d} className="text-left text-xs font-bold text-slate-600 uppercase py-3.5 px-4 min-w-[140px]">{d}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {timeSlots.map((slotTime) => (
                      <tr key={slotTime} className="border-b border-slate-100 hover:bg-slate-50/50">
                        <td className="py-3.5 px-4 text-xs font-bold text-slate-700 align-top whitespace-nowrap bg-slate-50/30">
                          {slotTime}
                        </td>
                        {days.map((dayName) => {
                          const matchedClass = timetableData.find(
                            r => (r.day_of_week === dayName || r.day === dayName) && (r.time_slot === slotTime || r.time === slotTime)
                          );

                          return (
                            <td key={dayName} className="py-2.5 px-2 align-top">
                              {matchedClass ? (
                                <div className={`border rounded-xl p-3 text-xs leading-relaxed font-semibold transition-all hover:shadow-xs ${colorMap[matchedClass.subject] || "bg-teal-50 border-teal-200 text-teal-950"}`}>
                                  <div className="font-bold text-slate-900 mb-1">{matchedClass.subject}</div>
                                  <div className="text-[11px] font-medium text-slate-700">
                                    {matchedClass.department} ({matchedClass.year_of_study || matchedClass.year || "3rd Year"})
                                  </div>
                                  <div className="text-[10px] font-bold text-teal-800 mt-1.5 inline-block bg-white/80 px-2 py-0.5 rounded-md border border-teal-200/50">
                                    📍 Room {matchedClass.room || "A-101"} {matchedClass.section ? `· Sec ${matchedClass.section}` : ""}
                                  </div>
                                </div>
                              ) : (
                                <div className="h-12 rounded-xl bg-slate-50/40 border border-dashed border-slate-100" />
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                title="No timetable entries found"
                description="Your timetable slots will appear here once allocated by the department administrator."
              />
            )}
          </SectionCard>
        </div>
      )}
    </div>
  );
}
