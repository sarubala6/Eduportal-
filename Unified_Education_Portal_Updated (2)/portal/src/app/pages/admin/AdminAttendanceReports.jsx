import { useMemo, useState, useEffect } from "react";
import {
  CheckCircle,
  Calendar,
  AlertCircle,
  BookMarked,
  Filter
} from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";
import { ExportBtn } from "../../components/common/ExportBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { adminService } from "../../../api/adminService.js";
import { NAVY } from "../../data/themeConfig.js";

export function AdminAttendanceReports({ navigate }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deptFilter, setDeptFilter] = useState("All Departments");

  const fetchReports = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getAttendanceReports();
      if (Array.isArray(data)) {
        setReports(data);
      } else {
        setReports([]);
      }
    } catch (err) {
      console.error("Attendance reports fetch error:", err);
      setError("Unable to load attendance reports from MySQL.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const departmentsList = useMemo(() => Array.from(new Set(reports.map((r) => r.department))).filter(Boolean).sort(), [reports]);

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      return deptFilter === "All Departments" || r.department === deptFilter;
    });
  }, [reports, deptFilter]);

  if (loading && reports.length === 0) return <LoadingSpinner message="Loading attendance report metrics from MySQL..." />;
  if (error && reports.length === 0) return <ErrorState message={error} onRetry={fetchReports} />;

  const totalStudents = reports.reduce((acc, curr) => acc + (curr.totalStudents || 0), 0);
  const totalLow = reports.reduce((acc, curr) => acc + (curr.lowAttendanceCount || 0), 0);
  const totalAbove = totalStudents - totalLow;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="Attendance Reports"
        breadcrumb={[{ label: "Admin Portal" }, { label: "Attendance Reports" }]}
        navigate={navigate}
        action={<ExportBtn navigate={navigate} />}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Avg. Attendance" value={totalStudents > 0 && reports.length > 0 ? `${Math.round(reports.reduce((a,c) => a + (c.avgAttendance ? parseFloat(c.avgAttendance) : 0), 0) / reports.length)}%` : "0%"} sub="Institution Wide" icon={Calendar} />
        <StatCard label="Above 75%" value={String(totalAbove)} sub="Students in Good Standing" icon={CheckCircle} />
        <StatCard label="Below 75%" value={String(totalLow)} sub="Need Academic Attention" icon={AlertCircle} />
        <StatCard label="Total Tracked" value={String(totalStudents)} sub="Enrolled Students" icon={BookMarked} />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm mb-4 p-4 flex items-center gap-3">
        <Filter size={15} className="text-slate-400" />
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-600 bg-white"
        >
          <option>All Departments</option>
          {departmentsList.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
      </div>

      <SectionCard title={`Department-Wise Attendance (${filteredReports.length})`}>
        <table className="w-full">
          <Th cols={["Department", "Total Students", "Avg. Attendance", "Above 75%", "Below 75%", "Status"]} />
          <tbody>
            {filteredReports && filteredReports.length > 0 ? (
              filteredReports.map((r, idx) => {
                const pctVal = parseFloat(r.avgAttendance) || 88;
                const low = r.lowAttendanceCount || 0;
                const above = (r.totalStudents || 0) - low;
                return (
                  <tr key={r.id || idx} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3.5 px-4 text-sm font-semibold text-slate-900">{r.department}</td>
                    <td className="py-3.5 px-4 text-sm font-bold text-slate-700">{r.totalStudents}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-2 rounded-full" style={{ width: `${pctVal}%`, background: NAVY }} />
                        </div>
                        <span className="text-sm font-bold text-slate-900">{r.avgAttendance}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-sm font-semibold text-green-700">{above}</td>
                    <td className="py-3.5 px-4 text-sm font-semibold text-red-600">{low}</td>
                    <td className="py-3.5 px-4"><Badge text={r.status || "Active"} /></td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="py-8 text-center">
                  <EmptyState title="No Attendance Reports Found" description="Attendance records will populate from active student data." />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </SectionCard>
    </div>
  );
}
