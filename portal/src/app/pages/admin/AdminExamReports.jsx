import { useMemo, useState, useEffect } from "react";
import {
  BookOpen,
  BarChart2,
  Download,
  CheckCircle,
  Award
} from "lucide-react";
import { ExportBtn } from "../../components/common/ExportBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { adminService } from "../../../api/adminService.js";

export function AdminExamReports({ navigate }) {
  const [deptFilter, setDeptFilter] = useState("All Departments");
  const [facultyFilter, setFacultyFilter] = useState("All Faculty");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reports, setReports] = useState([]);

  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getExamReports();
      if (Array.isArray(data)) {
        setReports(data);
      } else {
        setReports([]);
      }
    } catch (err) {
      console.error("Exam reports fetch error:", err);
      setError("Unable to load examination reports from MySQL.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const departmentNames = useMemo(() => Array.from(new Set(reports.map((r) => r.dept))).filter(Boolean).sort(), [reports]);
  const allFacultyNames = useMemo(() => {
    const set = new Set();
    reports.forEach(r => {
      if (Array.isArray(r.facultyInDept)) {
        r.facultyInDept.forEach(f => set.add(f));
      }
    });
    return Array.from(set).sort();
  }, [reports]);

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      const matchesDept = deptFilter === "All Departments" || r.dept === deptFilter || r.deptCode === deptFilter;
      const matchesFaculty = facultyFilter === "All Faculty" || (Array.isArray(r.facultyInDept) && r.facultyInDept.includes(facultyFilter));
      return matchesDept && matchesFaculty;
    });
  }, [reports, deptFilter, facultyFilter]);

  if (loading && reports.length === 0) return <LoadingSpinner message="Loading exam reports from MySQL..." />;
  if (error && reports.length === 0) return <ErrorState message={error} onRetry={fetchReports} />;

  const totalAppeared = reports.reduce((acc, r) => acc + (r.a || 0), 0);
  const totalPassed = reports.reduce((acc, r) => acc + (r.pass || 0), 0);
  const overallPassRate = totalAppeared > 0 ? ((totalPassed / totalAppeared) * 100).toFixed(1) + "%" : "0.0%";

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr title="Examination Reports" breadcrumb={[{ label: "Admin Portal" }, { label: "Exam Reports" }]} navigate={navigate} action={<ExportBtn navigate={navigate} />} />
      
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Evaluated" value={String(totalAppeared)} sub="Exam Appearances" icon={BookOpen} />
        <StatCard label="Overall Pass Rate" value={overallPassRate} sub="Across All Departments" icon={CheckCircle} />
        <StatCard label="Active Programs" value={String(reports.length)} sub="Departments" icon={BarChart2} />
        <StatCard label="Top Performance" value={reports.length > 0 ? (reports[0]?.deptCode || reports[0]?.dept || "N/A") : "N/A"} sub="Highest Pass %" icon={Award} />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm mb-4 p-4 flex flex-wrap gap-3">
        <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-600">
          <option>All Departments</option>
          {departmentNames.map((d) => <option key={d}>{d}</option>)}
        </select>
        <select value={facultyFilter} onChange={(e) => setFacultyFilter(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-600">
          <option>All Faculty</option>
          {allFacultyNames.map((f) => <option key={f}>{f}</option>)}
        </select>
      </div>

      <SectionCard title={`Exam Results Summary (${filtered.length})`}>
        <table className="w-full">
          <Th cols={["Department", "Courses", "Appeared", "Pass", "Fail", "Pass Rate", "Avg. Score", "Action"]} />
          <tbody>
            {filtered && filtered.length > 0 ? (
              filtered.map((r, i) => (
                <tr key={i} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3.5 px-4 text-sm font-semibold text-slate-900">{r.dept}</td>
                  <td className="py-3.5 px-4 text-sm text-slate-600">{r.c}</td>
                  <td className="py-3.5 px-4 text-sm text-slate-600">{r.a}</td>
                  <td className="py-3.5 px-4 text-sm font-semibold text-green-700">{r.pass}</td>
                  <td className="py-3.5 px-4 text-sm font-semibold text-red-600">{r.fail}</td>
                  <td className="py-3.5 px-4 text-sm font-bold text-slate-900">{r.pct}%</td>
                  <td className="py-3.5 px-4 text-sm font-bold text-slate-900">{r.avg}</td>
                  <td className="py-3.5 px-4">
                    <button onClick={() => navigate("export-pdf")} className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 flex items-center gap-1">
                      <Download size={11} /> Report
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="py-8 text-center">
                  <EmptyState title="No Examination Reports Found" description="Try selecting a different department filter." />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </SectionCard>
    </div>
  );
}
