import {
  BookOpen,
  BarChart2,
  Calendar,
  Award,
  Briefcase,
  GraduationCap,
  Building,
  UserCheck,
  AlertCircle
} from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";
import { ExportBtn } from "../../components/common/ExportBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { useAdminDashboard } from "../../../hooks/useAdminDashboard";
import { NAVY } from "../../data/themeConfig.js";

export function AdminDashboard({ navigate }) {
  const { stats, recentActivity, loading, error, refetch } = useAdminDashboard();

  if (loading && !stats) return <LoadingSpinner message="Loading Admin System Dashboard from MySQL..." />;
  if (error && !stats) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="Dashboard"
        breadcrumb={[{ label: "Admin Portal" }, { label: "Dashboard" }]}
        navigate={navigate}
        action={<ExportBtn navigate={navigate} />}
      />

      <div className="rounded-2xl p-6 mb-6" style={{ background: NAVY }}>
        <div className="text-teal-300 text-sm mb-1">Welcome back 👋</div>
        <h2 className="text-white text-2xl font-bold mb-1" style={{ fontFamily: "Lexend, sans-serif" }}>
          Admin User
        </h2>
        <p className="text-teal-300 text-sm">
          Institution Administrator · Academic Year 2025–26
        </p>
      </div>

      {/* Dynamic Stat Cards Grid 1 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Students" value={String(stats?.totalStudents ?? "0")} sub="Enrolled" icon={GraduationCap} />
        <StatCard label="Faculty Members" value={String(stats?.facultyMembers ?? "0")} sub="Active" icon={UserCheck} />
        <StatCard label="Departments" value={String(stats?.departments ?? "0")} sub="Academic" icon={Building} />
        <StatCard label="Open Complaints" value={String(stats?.openComplaints ?? "0")} sub="Pending" icon={AlertCircle} />
      </div>

      {/* Dynamic Stat Cards Grid 2 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Avg. Attendance" value={stats?.avgAttendance || "0%"} sub="Institution Wide" icon={Calendar} />
        <StatCard label="Placements" value={String(stats?.placementsDisbursed ?? "0")} sub="This Season" icon={Briefcase} />
        <StatCard label="Scholarships" value={String(stats?.scholarshipsTotal ?? "0")} sub="Programs" icon={Award} />
        <StatCard label="Active Courses" value={String(stats?.activeCourses ?? "0")} sub="All Programs" icon={BookOpen} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Dynamic Recent Activity Table */}
        <div className="lg:col-span-2">
          <SectionCard title="Recent Activity">
            <table className="w-full">
              <Th cols={["Event", "Department", "Date", "Status"]} />
              <tbody>
                {recentActivity && recentActivity.length > 0 ? (
                  recentActivity.map((item, i) => (
                    <tr key={item.id || i} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3 px-4 text-sm font-medium text-slate-900">{item.event || item.title}</td>
                      <td className="py-3 px-4 text-sm text-slate-600">{item.department || item.dept || "General"}</td>
                      <td className="py-3 px-4 text-sm text-slate-600">{item.date}</td>
                      <td className="py-3 px-4"><Badge text={item.status || "Active"} /></td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-xs text-slate-400">
                      No recent administrative activity recorded.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </SectionCard>
        </div>

        {/* Quick Navigation */}
        <SectionCard title="Quick Navigation">
          <div className="p-3 space-y-2">
            {[
              { label: "Students Management", icon: GraduationCap, page: "admin-students" },
              { label: "Faculty Management", icon: UserCheck, page: "admin-faculty" },
              { label: "Complaints Review", icon: AlertCircle, page: "admin-complaints" },
              { label: "Analytics", icon: BarChart2, page: "admin-analytics" }
            ].map((a) => (
              <button
                key={a.label}
                onClick={() => navigate(a.page)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border border-slate-200 hover:border-teal-300 hover:bg-teal-50 transition-all text-left"
              >
                <a.icon size={14} className="text-teal-950" />
                <span className="text-sm font-medium text-slate-700">{a.label}</span>
              </button>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
