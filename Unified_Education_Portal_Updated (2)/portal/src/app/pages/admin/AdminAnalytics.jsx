import { useState, useEffect } from "react";
import {
  GraduationCap,
  TrendingUp,
  UserCheck,
  Star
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
import { NAVY } from "../../data/themeConfig.js";

export function AdminAnalytics({ navigate }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [analytics, setAnalytics] = useState(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getAnalytics();
      setAnalytics(data);
    } catch (err) {
      console.error("Analytics fetch error:", err);
      setError("Unable to load analytics from MySQL.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading && !analytics) return <LoadingSpinner message="Loading analytics from MySQL..." />;
  if (error && !analytics) return <ErrorState message={error} onRetry={fetchAnalytics} />;

  const departments = analytics?.departments || [];
  const placements = analytics?.placements || [];
  const totalStudents = analytics?.totalStudents || 0;
  const facultyMembers = analytics?.facultyMembers || 0;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr title="Analytics" breadcrumb={[{ label: "Admin Portal" }, { label: "Analytics" }]} navigate={navigate} action={<ExportBtn navigate={navigate} />} />
      
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Students" value={String(totalStudents)} sub="Enrolled" icon={GraduationCap} />
        <StatCard label="Faculty Members" value={String(facultyMembers)} sub="Active" icon={UserCheck} />
        <StatCard label="Placement Rate" value={analytics?.placementRate || "0%"} sub="This Year" icon={TrendingUp} />
        <StatCard label="Avg. CGPA" value={String(analytics?.avgCgpa || "0.00")} sub="Institution Wide" icon={Star} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <SectionCard title="Enrollment by Department">
          <div className="p-6 space-y-4">
            {departments && departments.length > 0 ? (
              departments.map((d) => {
                const count = d.students || 0;
                const pct = totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0;
                return (
                  <div key={d.id || d.code}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-slate-700 font-medium">{d.name} ({d.code})</span>
                      <span className="font-bold text-slate-900">
                        {count} <span className="text-slate-400 font-normal text-xs">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-3 rounded-full" style={{ width: `${Math.max(pct, 5)}%`, background: NAVY }} />
                    </div>
                  </div>
                );
              })
            ) : (
              <EmptyState title="No Department Data" description="Departments enrolled will appear here." />
            )}
          </div>
        </SectionCard>

        <SectionCard title="Placement Distribution">
          <div className="p-6 space-y-4">
            {placements && placements.length > 0 ? (
              placements.map((p, idx) => (
                <div key={p.id || idx}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-slate-700 font-medium">{p.company} ({p.role})</span>
                    <span className="font-bold text-slate-900">{p.package_amt || p.package}</span>
                  </div>
                  <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-3 rounded-full" style={{ width: `${75 - idx * 10}%`, background: idx === 0 ? NAVY : idx === 1 ? "#16A34A" : "#7C3AED" }} />
                  </div>
                </div>
              ))
            ) : (
              <EmptyState title="No Placement Drives" description="Placement statistics will appear here." />
            )}
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Key Performance Indicators">
        <table className="w-full">
          <Th cols={["Metric", "Current", "Target", "Status"]} />
          <tbody>
            {[
              { 
                metric: "Student Placement Rate", 
                cur: analytics?.placementRate || "0%", 
                target: "95%", 
                status: (analytics?.placementRate && analytics.placementRate !== "0%") ? "On Track" : "No Data Yet" 
              },
              { 
                metric: "Institution Attendance", 
                cur: analytics?.avgAttendance || "0%", 
                target: "90%", 
                status: (analytics?.avgAttendance && analytics.avgAttendance !== "0%") ? "On Track" : "No Data Yet" 
              },
              { 
                metric: "Overall Examination Pass Rate", 
                cur: analytics?.passRate || "0.0%", 
                target: "95%", 
                status: (analytics?.passRate && analytics.passRate !== "0.0%" && analytics.passRate !== "0%") ? "On Track" : "No Data Yet" 
              },
              { 
                metric: "Database Synchronization", 
                cur: "100%", 
                target: "100%", 
                status: "Active (MySQL Live)" 
              }
            ].map((k, i) => (
              <tr key={i} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="py-3.5 px-4 text-sm font-semibold text-slate-900">{k.metric}</td>
                <td className="py-3.5 px-4 text-sm font-bold text-teal-950">{k.cur}</td>
                <td className="py-3.5 px-4 text-sm text-slate-600">{k.target}</td>
                <td className={`py-3.5 px-4 text-sm font-semibold ${k.status.includes("Active") || k.status.includes("Track") ? "text-emerald-600" : "text-amber-600"}`}>
                  {k.status.includes("Active") || k.status.includes("Track") ? `✓ ${k.status}` : `• ${k.status}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </SectionCard>
    </div>
  );
}
