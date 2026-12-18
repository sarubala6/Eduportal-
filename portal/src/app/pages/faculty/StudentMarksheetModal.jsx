import { useState, useEffect } from "react";
import { X, Award, BookOpen, GraduationCap, CheckCircle } from "lucide-react";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import api from "../../../api/axiosConfig";
import { NAVY } from "../../data/themeConfig.js";

export function StudentMarksheetModal({ student, onClose }) {
  const [marksheetData, setMarksheetData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSemTab, setActiveSemTab] = useState(1);

  useEffect(() => {
    let isMounted = true;
    if (student?.id) {
      setLoading(true);
      api.get(`/student/${student.id}/marksheet`)
        .then((res) => {
          if (isMounted) {
            setMarksheetData(res.data);
            if (res.data?.semesters?.length > 0) {
              setActiveSemTab(res.data.semesters[0].semesterNumber);
            }
            setLoading(false);
          }
        })
        .catch((err) => {
          console.error("Failed to load student marksheet:", err);
          if (isMounted) setLoading(false);
        });
    }
    return () => { isMounted = false; };
  }, [student]);

  if (!student) return null;

  const activeSem = marksheetData?.semesters?.find(s => s.semesterNumber === activeSemTab);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden my-8 animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="p-6 text-white relative flex justify-between items-start" style={{ background: NAVY }}>
          <div>
            <div className="flex items-center gap-2 text-teal-300 text-xs font-semibold uppercase tracking-wider mb-1">
              <GraduationCap size={16} /> Official Academic Marksheet
            </div>
            <h2 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: "Lexend, sans-serif" }}>
              {marksheetData?.student?.name || student.name}
            </h2>
            <div className="flex flex-wrap items-center gap-4 text-xs text-teal-200 font-medium">
              <span>Roll No: <strong className="text-white font-mono">{marksheetData?.student?.rollNo || student.rollNo || student.id}</strong></span>
              <span>•</span>
              <span>Branch: <strong className="text-white">{marksheetData?.student?.dept || student.dept || "Computer Science & Engineering"}</strong></span>
              <span>•</span>
              <span>Year: <strong className="text-white">{marksheetData?.student?.year || student.year || "1st Year"}</strong></span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {loading ? (
            <LoadingSpinner message="Fetching live database semester marksheet..." />
          ) : (
            <div>
              {/* Top GPA Overview Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-teal-50/70 border border-teal-200/80 rounded-2xl p-4 flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-teal-600 text-white">
                    <Award size={20} />
                  </div>
                  <div>
                    <div className="text-xs text-teal-700 font-medium">Cumulative CGPA</div>
                    <div className="text-xl font-extrabold text-teal-950">
                      {marksheetData?.student?.cgpa !== "N/A" && marksheetData?.student?.cgpa ? `${marksheetData.student.cgpa} / 10.00` : "N/A"}
                    </div>
                  </div>
                </div>

                <div className="bg-indigo-50/70 border border-indigo-200/80 rounded-2xl p-4 flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-indigo-600 text-white">
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <div className="text-xs text-indigo-700 font-medium">Active Semester SGPA</div>
                    <div className="text-xl font-extrabold text-indigo-950">
                      {activeSem?.sgpa !== "N/A" && activeSem?.sgpa ? `${activeSem.sgpa} / 10.00` : "N/A"}
                    </div>
                  </div>
                </div>

                <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 flex items-center gap-3 col-span-2 sm:col-span-1">
                  <div className="p-2.5 rounded-xl bg-emerald-600 text-white">
                    <CheckCircle size={20} />
                  </div>
                  <div>
                    <div className="text-xs text-emerald-700 font-medium">Available Semesters</div>
                    <div className="text-xl font-extrabold text-emerald-950">
                      {marksheetData?.semesters?.length || 0} Semester(s)
                    </div>
                  </div>
                </div>
              </div>

              {/* Semester Tabs - Dynamically Generated from API Response */}
              <div className="flex items-center gap-2 border-b border-slate-200 mb-6 overflow-x-auto pb-1">
                {marksheetData?.semesters?.map((sem) => (
                  <button
                    key={sem.semesterNumber}
                    onClick={() => setActiveSemTab(sem.semesterNumber)}
                    className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                      activeSemTab === sem.semesterNumber
                        ? "bg-teal-800 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {sem.semesterName}
                  </button>
                ))}
              </div>

              {/* Semester Course Marks Table */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex justify-between items-center">
                  <h4 className="text-sm font-bold text-slate-800">
                    {activeSem?.semesterName} Course Performance
                  </h4>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-teal-100 text-teal-800">
                    SGPA: {activeSem?.sgpa}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 text-slate-700 uppercase tracking-wider font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4">Course Code</th>
                        <th className="py-3 px-4">Course Name</th>
                        <th className="py-3 px-4 text-center">Credits</th>
                        <th className="py-3 px-4 text-center">Internal (/50)</th>
                        <th className="py-3 px-4 text-center">External (/50)</th>
                        <th className="py-3 px-4 text-center">Total (/100)</th>
                        <th className="py-3 px-4 text-center">Grade</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {activeSem?.courses && activeSem.courses.length > 0 ? (
                        activeSem.courses.map((c, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                            <td className="py-3 px-4 font-mono font-bold text-slate-900">{c.code}</td>
                            <td className="py-3 px-4 font-medium text-slate-800">{c.name}</td>
                            <td className="py-3 px-4 text-center font-semibold">{c.credits}</td>
                            <td className="py-3 px-4 text-center font-mono">
                              {c.internal !== null ? c.internal : <span className="text-slate-400 italic">Not Entered</span>}
                            </td>
                            <td className="py-3 px-4 text-center font-mono">
                              {c.external !== null ? c.external : <span className="text-slate-400 italic">Not Entered</span>}
                            </td>
                            <td className="py-3 px-4 text-center font-bold text-slate-900">
                              {c.total !== null ? c.total : <span className="text-slate-400 italic font-normal">Not Entered</span>}
                            </td>
                            <td className="py-3 px-4 text-center">
                              <span className={`px-2.5 py-1 rounded-lg font-bold text-xs ${
                                c.grade === "O" ? "bg-emerald-100 text-emerald-800" :
                                c.grade === "A+" ? "bg-teal-100 text-teal-800" :
                                c.grade === "A" ? "bg-indigo-100 text-indigo-800" :
                                c.grade === "B+" ? "bg-blue-100 text-blue-800" :
                                c.grade === "RA" ? "bg-rose-100 text-rose-800" : "bg-slate-100 text-slate-600 font-normal"
                              }`}>
                                {c.grade}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7} className="py-6 text-center text-xs text-slate-400">
                            No courses registered for this semester in the database.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-200 transition-colors"
          >
            Close Marksheet
          </button>
        </div>

      </div>
    </div>
  );
}
