import { useState, useEffect, useMemo } from "react";
import { Save, AlertCircle, CheckCircle, BookOpen, Layers, Users, Award, BarChart2 } from "lucide-react";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { facultyService } from "../../../api/facultyService.js";

export function FacultyMarks({ navigate, showToast }) {
  const facultyEmail = localStorage.getItem("userEmail") || "faculty@kce.ac.in";
  const facultyId = localStorage.getItem("userId") || "1";

  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectKey, setSelectedSubjectKey] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("1");
  const [academicYear, setAcademicYear] = useState("2024-2025");

  const [students, setStudents] = useState([]);
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [saving, setSaving] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // 1. Fetch Assigned Subjects on Mount
  useEffect(() => {
    async function loadSubjects() {
      setLoadingSubjects(true);
      setErrorMsg("");
      try {
        const subData = await facultyService.getFacultySubjects(facultyId);
        if (Array.isArray(subData) && subData.length > 0) {
          setSubjects(subData);
          const first = subData[0];
          setSelectedSubjectKey(`${first.subjectCode}_${first.department}_${first.semester}`);
          setSelectedSemester(String(first.semester || "1"));
        } else {
          setSubjects([]);
        }
      } catch (err) {
        console.error("Failed to load subjects:", err);
        setErrorMsg("Failed to load assigned subjects from database.");
      } finally {
        setLoadingSubjects(false);
      }
    }
    loadSubjects();
  }, [facultyId]);

  // Selected Subject Details
  const activeSubject = useMemo(() => {
    return subjects.find(s => `${s.subjectCode}_${s.department}_${s.semester}` === selectedSubjectKey) || null;
  }, [subjects, selectedSubjectKey]);

  useEffect(() => {
    if (activeSubject) {
      setSelectedSemester(String(activeSubject.semester || "1"));
    }
  }, [activeSubject]);

  // 2. Load Student Roster when Subject or Semester Selected
  useEffect(() => {
    if (!activeSubject) {
      setStudents([]);
      return;
    }

    async function loadRoster() {
      setLoadingRoster(true);
      setErrorMsg("");
      setSuccessMsg("");
      try {
        const semToUse = selectedSemester || activeSubject.semester || "1";
        const roster = await facultyService.getMarksStudents(
          activeSubject.department,
          activeSubject.yearOfStudy,
          semToUse,
          activeSubject.subjectCode
        );

        setStudents(Array.isArray(roster) ? roster : []);
      } catch (err) {
        console.error("Failed to fetch student roster:", err);
        setErrorMsg("Could not load student roster from database.");
      } finally {
        setLoadingRoster(false);
      }
    }
    loadRoster();
  }, [activeSubject, selectedSemester]);

  // Calculate Marks Conversion Live as Faculty Types
  // Formula: Internal 1 (50->20), Internal 2 (50->20), Assignment (20->10), Practical (100->25), Final Exam (100->75)
  const calculateStudentMarks = (item) => {
    const i1 = Number(item.internal1 || 0);
    const i2 = Number(item.internal2 || 0);
    const asgn = Number(item.assignmentMarks || 0);
    const prac = Number(item.practicalMarks || 0);
    const finalEx = Number(item.finalExam || 0);

    const cI1 = (i1 / 50) * 20;
    const cI2 = (i2 / 50) * 20;
    const cAsgn = (asgn / 20) * 10;
    const cPrac = (prac / 100) * 25;
    const cFinal = (finalEx / 100) * 75;

    const total = Number((cI1 + cI2 + cAsgn + cPrac + cFinal).toFixed(2));
    const percentage = total;

    let grade = "F";
    if (percentage >= 91) grade = "O";
    else if (percentage >= 81) grade = "A+";
    else if (percentage >= 71) grade = "A";
    else if (percentage >= 61) grade = "B+";
    else if (percentage >= 50) grade = "B";
    else grade = "F";

    const result = percentage >= 50 ? "Pass" : "Fail";
    return { total, percentage, grade, result };
  };

  const handleInputChange = (studentId, field, value) => {
    setSuccessMsg("");
    setStudents(prev => prev.map(st => {
      if (st.studentId !== studentId) return st;
      return {
        ...st,
        [field]: value
      };
    }));
  };

  // Class Summary Calculations
  const stats = useMemo(() => {
    if (students.length === 0) return { avg: 0, highest: 0, pass: 0, fail: 0 };
    let sum = 0;
    let highest = 0;
    let pass = 0;
    let fail = 0;

    students.forEach(st => {
      const calc = calculateStudentMarks(st);
      sum += calc.total;
      if (calc.total > highest) highest = calc.total;
      if (calc.result === "Pass") pass++;
      else fail++;
    });

    const avg = Number((sum / students.length).toFixed(1));
    return { avg, highest, pass, fail };
  }, [students]);

  // Save All Marks
  const handleSaveAll = async () => {
    if (!activeSubject) return;
    if (!window.confirm(`Save marks for ${students.length} students?`)) return;

    setSaving(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const payload = {
        facultyId: Number(facultyId) || 1,
        subjectCode: activeSubject.subjectCode,
        subjectName: activeSubject.subjectName,
        department: activeSubject.department,
        yearOfStudy: activeSubject.yearOfStudy,
        semester: activeSubject.semester,
        academicYear,
        studentMarks: students.map(st => ({
          studentId: st.studentId,
          studentName: st.studentName,
          rollNumber: st.rollNumber,
          internal1: Number(st.internal1 || 0),
          internal2: Number(st.internal2 || 0),
          assignmentMarks: Number(st.assignmentMarks || 0),
          practicalMarks: Number(st.practicalMarks || 0),
          finalExam: Number(st.finalExam || 0)
        }))
      };

      const res = await facultyService.saveMarksModule(payload);
      const msg = res.message || `Marks saved for ${students.length} students!`;
      setSuccessMsg(msg);
      showToast?.(msg);
    } catch (err) {
      console.error("Save marks error:", err);
      setErrorMsg(err.response?.data?.error || err.message || "Failed to save marks to database.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }} className="pb-12">
      <PageHdr
        title="Student Marks Entry"
        breadcrumb={[{ label: "Faculty Portal" }, { label: "Marks Entry" }]}
        navigate={navigate}
      />

      {/* Top Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 flex-1">
          {/* Select Course Dropdown */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <BookOpen size={15} className="text-teal-700" /> Select Course:
            </label>
            <select
              value={selectedSubjectKey}
              onChange={(e) => setSelectedSubjectKey(e.target.value)}
              disabled={loadingSubjects}
              className="border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-teal-600 bg-white min-w-[260px]"
            >
              {subjects.length > 0 ? (
                subjects.map(s => (
                  <option key={`${s.subjectCode}_${s.department}_${s.semester}`} value={`${s.subjectCode}_${s.department}_${s.semester}`}>
                    {s.displayName || `${s.subjectCode} - ${s.subjectName}`}
                  </option>
                ))
              ) : (
                <option value="">No Assigned Courses</option>
              )}
            </select>
          </div>

          {/* Semester Dropdown */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Layers size={15} className="text-teal-700" /> Semester:
            </label>
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="border border-slate-300 rounded-xl px-3.5 py-1.5 text-xs font-bold text-slate-900 outline-none focus:border-teal-600 bg-white cursor-pointer shadow-2xs"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={String(sem)}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>

          {/* Academic Year */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-700">Academic Year:</label>
            <input
              type="text"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-28 border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 bg-slate-50 outline-none"
            />
          </div>
        </div>

        {activeSubject && students.length > 0 && (
          <button
            onClick={handleSaveAll}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-xl shadow-xs transition-all disabled:opacity-50"
          >
            <Save size={15} />
            {saving ? "Saving Marks..." : "Save All Marks"}
          </button>
        )}
      </div>

      {/* Messages */}
      {errorMsg && (
        <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700 flex items-center gap-2">
          <AlertCircle size={16} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle size={16} className="shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Roster Section */}
      <SectionCard title={activeSubject ? `Marks Entry Roster — ${activeSubject.subjectName} (${students.length} Students)` : "Student Marks Entry Roster"}>
        {loadingRoster ? (
          <LoadingSpinner message="Loading enrolled student roster from database..." />
        ) : students.length > 0 ? (
          <div>
            <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-sm mb-5">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                    <th className="py-3 px-3 w-12 text-center">S.No</th>
                    <th className="py-3 px-3">Roll Number</th>
                    <th className="py-3 px-3">Student Name</th>
                    <th className="py-3 px-3 text-center">Internal 1 (Max 50)</th>
                    <th className="py-3 px-3 text-center">Internal 2 (Max 50)</th>
                    <th className="py-3 px-3 text-center">Assignment (Max 20)</th>
                    <th className="py-3 px-3 text-center">Practical (Max 100)</th>
                    <th className="py-3 px-3 text-center">Final Exam (Max 100)</th>
                    <th className="py-3 px-3 text-center">Total (100)</th>
                    <th className="py-3 px-3 text-center">Grade</th>
                    <th className="py-3 px-3 text-center">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((st, idx) => {
                    const calc = calculateStudentMarks(st);

                    return (
                      <tr key={st.studentId} className="border-b border-slate-100 hover:bg-slate-50/80 transition-colors text-xs">
                        <td className="py-3 px-3 text-center font-bold text-slate-400">{idx + 1}</td>
                        <td className="py-3 px-3 font-mono font-bold text-slate-700">{st.rollNumber}</td>
                        <td className="py-3 px-3 font-bold text-slate-900">{st.studentName}</td>

                        {/* Internal 1 */}
                        <td className="py-3 px-2 text-center">
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={st.internal1}
                            onChange={(e) => handleInputChange(st.studentId, "internal1", e.target.value)}
                            className="w-16 text-center border border-slate-300 rounded-lg py-1 font-bold outline-none focus:border-teal-600 bg-white"
                          />
                        </td>

                        {/* Internal 2 */}
                        <td className="py-3 px-2 text-center">
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={st.internal2}
                            onChange={(e) => handleInputChange(st.studentId, "internal2", e.target.value)}
                            className="w-16 text-center border border-slate-300 rounded-lg py-1 font-bold outline-none focus:border-teal-600 bg-white"
                          />
                        </td>

                        {/* Assignment */}
                        <td className="py-3 px-2 text-center">
                          <input
                            type="number"
                            min="0"
                            max="20"
                            value={st.assignmentMarks}
                            onChange={(e) => handleInputChange(st.studentId, "assignmentMarks", e.target.value)}
                            className="w-16 text-center border border-slate-300 rounded-lg py-1 font-bold outline-none focus:border-teal-600 bg-white"
                          />
                        </td>

                        {/* Practical */}
                        <td className="py-3 px-2 text-center">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={st.practicalMarks}
                            onChange={(e) => handleInputChange(st.studentId, "practicalMarks", e.target.value)}
                            className="w-16 text-center border border-slate-300 rounded-lg py-1 font-bold outline-none focus:border-teal-600 bg-white"
                          />
                        </td>

                        {/* Final Exam */}
                        <td className="py-3 px-2 text-center">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={st.finalExam}
                            onChange={(e) => handleInputChange(st.studentId, "finalExam", e.target.value)}
                            className="w-16 text-center border border-slate-300 rounded-lg py-1 font-bold outline-none focus:border-teal-600 bg-white"
                          />
                        </td>

                        {/* Live Total */}
                        <td className="py-3 px-3 text-center font-extrabold text-slate-900 bg-slate-50/50">
                          {calc.total}
                        </td>

                        {/* Live Grade Badge */}
                        <td className="py-3 px-3 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-black border ${
                            calc.grade === "O" || calc.grade === "A+"
                              ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                              : calc.grade === "A" || calc.grade === "B+"
                              ? "bg-blue-100 text-blue-800 border-blue-300"
                              : calc.grade === "B"
                              ? "bg-amber-100 text-amber-800 border-amber-300"
                              : "bg-rose-100 text-rose-800 border-rose-300"
                          }`}>
                            {calc.grade}
                          </span>
                        </td>

                        {/* Live Result Badge */}
                        <td className="py-3 px-3 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase ${
                            calc.result === "Pass" ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-rose-50 text-rose-800 border border-rose-200"
                          }`}>
                            {calc.result}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Summary Row at Bottom */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-wrap items-center justify-between gap-4 text-xs font-bold text-slate-800">
              <div className="flex items-center gap-6">
                <span>Class Average: <strong className="text-teal-900 text-sm">{stats.avg}</strong></span>
                <span>Highest Marks: <strong className="text-teal-900 text-sm">{stats.highest}</strong></span>
              </div>
              <div className="flex items-center gap-4">
                <span className="px-3 py-1 bg-emerald-100 text-emerald-900 rounded-lg border border-emerald-300">
                  Pass Count: {stats.pass}
                </span>
                <span className="px-3 py-1 bg-rose-100 text-rose-900 rounded-lg border border-rose-300">
                  Fail Count: {stats.fail}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-12 text-center border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
            <Users size={36} className="mx-auto text-slate-300 mb-2" />
            <h4 className="text-sm font-bold text-slate-700">No students found for this course</h4>
            <p className="text-xs text-slate-500 mt-1 font-medium">Select a valid subject above to load student roster and input marks.</p>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
