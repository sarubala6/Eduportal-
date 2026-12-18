import { useState, useEffect } from "react";
import {
  ArrowLeft
} from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { adminService } from "../../../api/adminService.js";
import { studentService } from "../../../api/studentService.js";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";

export function StudentDetails({ student: studentProp, goBack }) {
  const [s, setS] = useState(studentProp);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(!studentProp);

  useEffect(() => {
    if (!studentProp) {
      adminService.getStudents().then(list => {
        if (Array.isArray(list) && list.length > 0) {
          setS(list[0]);
        }
      }).finally(() => setLoading(false));
    }
    studentService.getExamResults().then(data => {
      if (Array.isArray(data)) setResults(data);
    }).catch(() => {});
  }, [studentProp]);

  if (loading || !s) return <LoadingSpinner message="Loading student details..." />;

  const name = s.name || "Student";
  const dept = s.department || s.dept || "Computer Science";
  const year = s.year || "3rd Year";
  const status = s.status || "Active";
  const gpa = s.cgpa || s.gpa || "8.5";
  const attendance = s.attendance || "90%";
  const id = s.rollNo || s.id || "CS21301";
  const email = s.email || `${name.toLowerCase().replace(/\s+/g, ".")}@edu.in`;
  const dob = s.dob || "2003-05-15";
  const phone = s.phone || "+91 98765 43210";
  const address = s.address || "Campus Hostel, Block A";

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <button onClick={goBack} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors">
        <ArrowLeft size={14} /> Back
      </button>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-teal-100 flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl font-bold text-teal-950" style={{ fontFamily: "Lexend, sans-serif" }}>{name.charAt(0)}</span>
            </div>
            <h3 className="font-bold text-slate-900 text-lg" style={{ fontFamily: "Lexend, sans-serif" }}>{name}</h3>
            <p className="text-slate-500 text-sm mt-0.5">{dept} · {year}</p>
            <div className="mt-2"><Badge text={status} /></div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="bg-slate-50 rounded-xl p-3"><div className="font-bold text-teal-950 text-lg">{gpa}</div><div className="text-xs text-slate-500">CGPA</div></div>
              <div className="bg-slate-50 rounded-xl p-3"><div className="font-bold text-teal-950 text-lg">{attendance}</div><div className="text-xs text-slate-500">Attendance</div></div>
            </div>
          </div>
        </div>
        <div className="lg:col-span-2 space-y-5">
          <SectionCard title="Personal Information">
            <div className="p-5 grid grid-cols-2 gap-4">
              {[["Roll Number", id], ["Date of Birth", dob], ["Email", email], ["Phone", phone], ["Address", address], ["Department", dept]].map(([l, v]) => (
                <div key={l}>
                  <div className="text-xs font-semibold text-slate-500 mb-0.5">{l}</div>
                  <div className="text-sm text-slate-900">{v}</div>
                </div>
              ))}
            </div>
          </SectionCard>
          <SectionCard title="Academic Performance">
            <table className="w-full">
              <Th cols={["Subject", "Score / Total", "Grade", "Status"]} />
              <tbody>
                {results && results.length > 0 ? (
                  results.map((r, i) => (
                    <tr key={r.subject || i} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3 px-4 text-sm text-slate-900">{r.subject}</td>
                      <td className="py-3 px-4 text-sm font-bold text-slate-900">{r.total || r.marks || 90}/100</td>
                      <td className="py-3 px-4 font-bold text-teal-950 text-sm">{r.grade || "A"}</td>
                      <td className="py-3 px-4"><Badge text={r.status || "Passed"} /></td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-xs text-slate-400">No examination results on record.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
