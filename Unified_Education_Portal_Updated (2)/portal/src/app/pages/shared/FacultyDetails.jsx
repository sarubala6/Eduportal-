import { useState, useEffect } from "react";
import {
  ArrowLeft
} from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { adminService } from "../../../api/adminService.js";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";

export function FacultyDetails({ faculty: facultyProp, goBack }) {
  const [f, setF] = useState(facultyProp);
  const [loading, setLoading] = useState(!facultyProp);

  useEffect(() => {
    if (!facultyProp) {
      adminService.getFaculty().then(list => {
        if (Array.isArray(list) && list.length > 0) {
          setF(list[0]);
        }
      }).finally(() => setLoading(false));
    }
  }, [facultyProp]);

  if (loading || !f) return <LoadingSpinner message="Loading faculty details..." />;

  const name = f.name || "Faculty Member";
  const initials = name.split(" ").map(n => n.charAt(0)).join("").substring(0, 2) || "FM";
  const designation = f.designation || "Faculty";
  const dept = f.department || f.dept || "Department";
  const status = f.status || "Active";
  const id = f.empId || f.id || "F001";
  const email = f.email || `${name.toLowerCase().replace(/\s+/g, ".")}@edu.in`;
  const phone = f.phone || "+91 98765 11111";
  const experience = f.experience || "—";
  const subjects = f.subjects || "—";
  const joined = f.joined || "—";

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <button onClick={goBack} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors">
        <ArrowLeft size={14} /> Back
      </button>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-teal-100 flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl font-bold text-teal-950">{initials}</span>
            </div>
            <h3 className="font-bold text-slate-900" style={{ fontFamily: "Lexend, sans-serif" }}>{name}</h3>
            <p className="text-slate-500 text-sm mt-0.5">{designation}</p>
            <p className="text-slate-500 text-xs mt-0.5">{dept}</p>
            <div className="mt-3"><Badge text={status} /></div>
          </div>
        </div>
        <div className="lg:col-span-2">
          <SectionCard title="Faculty Information">
            <div className="p-5 grid grid-cols-2 gap-4">
              {[["Faculty ID", id], ["Email", email], ["Phone", phone], ["Experience", experience], ["Subjects", subjects], ["Joined", joined]].map(([l, v]) => (
                <div key={l}>
                  <div className="text-xs font-semibold text-slate-500 mb-0.5">{l}</div>
                  <div className="text-sm text-slate-900">{v}</div>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
