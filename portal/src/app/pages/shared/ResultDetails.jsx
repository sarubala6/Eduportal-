import { useState, useEffect, useMemo } from "react";
import { ArrowLeft, Award, Layers, CheckCircle } from "lucide-react";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { studentService } from "../../../api/studentService.js";

export function ResultDetails({ goBack, navigate }) {
  const [marksData, setMarksData] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSem, setActiveSem] = useState(1);

  const studentId = localStorage.getItem("userId") || "1";

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [mList, pData] = await Promise.all([
          studentService.getStudentMarksModule(studentId),
          studentService.getProfile()
        ]);
        if (Array.isArray(mList)) setMarksData(mList);
        if (pData) setProfile(pData);
      } catch (err) {
        console.error("Failed to load student results:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [studentId]);

  // Unique Semesters present in marksData
  const availableSemesters = useMemo(() => {
    const sems = Array.from(new Set(marksData.map(m => m.semester || 1))).sort((a, b) => a - b);
    return sems.length > 0 ? sems : [1];
  }, [marksData]);

  useEffect(() => {
    if (availableSemesters.length > 0 && !availableSemesters.includes(activeSem)) {
      setActiveSem(availableSemesters[0]);
    }
  }, [availableSemesters]);

  // Filter marks for current selected semester tab
  const currentSemMarks = useMemo(() => {
    return marksData.filter(m => (m.semester || 1) === activeSem);
  }, [marksData, activeSem]);

  // Semester SGPA & Overall CGPA calculation
  const gradePoints = { "O": 10, "A+": 9, "A": 8, "B+": 7, "B": 6, "F": 0 };

  const currentSemSgpa = useMemo(() => {
    if (currentSemMarks.length === 0) return "0.00";
    let pts = 0;
    let cr = 0;
    currentSemMarks.forEach(m => {
      const p = gradePoints[m.grade] !== undefined ? gradePoints[m.grade] : 0;
      pts += p * 4;
      cr += 4;
    });
    return cr > 0 ? (pts / cr).toFixed(2) : "0.00";
  }, [currentSemMarks]);

  const overallCgpa = useMemo(() => {
    if (marksData.length === 0) return profile?.cgpa || profile?.gpa || "0.00";
    let pts = 0;
    let cr = 0;
    marksData.forEach(m => {
      const p = gradePoints[m.grade] !== undefined ? gradePoints[r => r.grade] : (gradePoints[m.grade] || 0);
      pts += p * 4;
      cr += 4;
    });
    return cr > 0 ? (pts / cr).toFixed(2) : profile?.cgpa || "0.00";
  }, [marksData, profile]);

  const overallResult = useMemo(() => {
    if (currentSemMarks.length === 0) return "PASS";
    return currentSemMarks.some(m => m.result === "Fail" || m.grade === "F") ? "FAIL" : "PASS";
  }, [currentSemMarks]);

  if (loading) return <LoadingSpinner message="Loading semester results and marksheet from MySQL..." />;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }} className="pb-12">
      <PageHdr
        title="Academic Results & Marksheet"
        breadcrumb={[{ label: "Student Portal" }, { label: "Results" }]}
        navigate={navigate}
        action={
          goBack ? (
            <button onClick={goBack} className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all">
              <ArrowLeft size={14} /> Back
            </button>
          ) : null
        }
      />

      {/* Semester Tabs */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2 border-b border-slate-200">
        {availableSemesters.map((sem) => (
          <button
            key={sem}
            onClick={() => setActiveSem(sem)}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-2xs ${
              activeSem === sem
                ? "bg-teal-800 text-white shadow-xs"
                : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            Semester {sem}
          </button>
        ))}
      </div>

      {/* Marksheet Table */}
      <SectionCard title={`Semester ${activeSem} Marksheet Breakdown`}>
        {currentSemMarks.length > 0 ? (
          <div>
            <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-sm mb-5">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                    <th className="py-3.5 px-4">Subject Code</th>
                    <th className="py-3.5 px-4">Subject Name</th>
                    <th className="py-3.5 px-3 text-center">Internal 1 (/20)</th>
                    <th className="py-3.5 px-3 text-center">Internal 2 (/20)</th>
                    <th className="py-3.5 px-3 text-center">Assignment (/10)</th>
                    <th className="py-3.5 px-3 text-center">Practical (/25)</th>
                    <th className="py-3.5 px-3 text-center">Final Exam (/75)</th>
                    <th className="py-3.5 px-3 text-center">Total (/100)</th>
                    <th className="py-3.5 px-3 text-center">Grade</th>
                    <th className="py-3.5 px-3 text-center">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {currentSemMarks.map((m) => {
                    const cI1 = Number(((m.internal1 / 50) * 20).toFixed(1));
                    const cI2 = Number(((m.internal2 / 50) * 20).toFixed(1));
                    const cAsgn = Number(((m.assignmentMarks / 20) * 10).toFixed(1));
                    const cPrac = Number(((m.practicalMarks / 100) * 25).toFixed(1));
                    const cFinal = Number(((m.finalExam / 100) * 75).toFixed(1));

                    return (
                      <tr key={m.id || m.subjectCode} className="border-b border-slate-100 hover:bg-slate-50/80 transition-colors text-xs">
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-700">{m.subjectCode}</td>
                        <td className="py-3.5 px-4 font-bold text-slate-900">{m.subjectName}</td>
                        <td className="py-3.5 px-3 text-center font-medium text-slate-600">{cI1}</td>
                        <td className="py-3.5 px-3 text-center font-medium text-slate-600">{cI2}</td>
                        <td className="py-3.5 px-3 text-center font-medium text-slate-600">{cAsgn}</td>
                        <td className="py-3.5 px-3 text-center font-medium text-slate-600">{cPrac}</td>
                        <td className="py-3.5 px-3 text-center font-medium text-slate-600">{cFinal}</td>
                        <td className="py-3.5 px-3 text-center font-extrabold text-slate-900 bg-slate-50/50">
                          {m.totalMarks}
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-black border ${
                            m.grade === "O" || m.grade === "A+"
                              ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                              : m.grade === "A" || m.grade === "B+"
                              ? "bg-blue-100 text-blue-800 border-blue-300"
                              : m.grade === "B"
                              ? "bg-amber-100 text-amber-800 border-amber-300"
                              : "bg-rose-100 text-rose-800 border-rose-300"
                          }`}>
                            {m.grade}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-bold uppercase ${
                            m.result === "Pass" ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-rose-50 text-rose-800 border border-rose-200"
                          }`}>
                            {m.result}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* SGPA & CGPA Footer */}
            <div className="p-4 bg-teal-50 border border-teal-200 rounded-2xl flex flex-wrap items-center justify-between gap-4 text-xs font-bold text-slate-800">
              <div className="flex items-center gap-8 text-sm">
                <span>Semester {activeSem} SGPA: <strong className="text-teal-950 text-base">{currentSemSgpa}</strong></span>
                <span>Cumulative CGPA: <strong className="text-teal-950 text-base">{overallCgpa}</strong></span>
              </div>
              <div>
                <span className={`px-4 py-1.5 rounded-xl text-xs font-black uppercase ${
                  overallResult === "PASS" ? "bg-emerald-100 text-emerald-900 border border-emerald-300" : "bg-rose-100 text-rose-900 border border-rose-300"
                }`}>
                  Overall Status: {overallResult}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-12 text-center border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
            <Award size={36} className="mx-auto text-slate-300 mb-2" />
            <h4 className="text-sm font-bold text-slate-700">No marks published for Semester {activeSem}</h4>
            <p className="text-xs text-slate-500 mt-1 font-medium">Marks entered by faculty will automatically appear in this marksheet.</p>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
