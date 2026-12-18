import {
  Users,
  BarChart2,
  FileText,
  CheckCircle,
  Plus,
  Calendar,
  ClipboardList,
  BookMarked
} from "lucide-react";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { useFacultyDashboard } from "../../../hooks/useFacultyDashboard";
import { NAVY } from "../../data/mockData.jsx";

export function FacultyDashboard({ navigate }) {
  const { profile, stats, todayClasses, quickActionCounts, loading, error, refetch } = useFacultyDashboard();

  if (loading) return <LoadingSpinner message="Loading Faculty Dashboard from REST API..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr title="Dashboard" breadcrumb={[{ label: "Faculty Portal" }, { label: "Dashboard" }]} navigate={navigate} />

      {/* Dynamic Faculty Profile Banner */}
      <div className="rounded-2xl p-6 mb-6 relative overflow-hidden" style={{ background: NAVY }}>
        <div className="relative z-10">
          <div className="text-teal-300 text-sm mb-1">Welcome back 👋</div>
          <h2 className="text-white text-2xl font-bold mb-1" style={{ fontFamily: "Lexend, sans-serif" }}>
            {profile?.name || "Dr. Sunita Reddy"}
          </h2>
          <p className="text-teal-300 text-sm">
            {profile?.designation} · {profile?.department} · Employee ID: {profile?.employeeId} · {profile?.semester}
          </p>
        </div>
      </div>

      {/* Dynamic Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Classes Today" value={String(stats?.classesToday ?? 0)} sub="Scheduled" icon={BookMarked} />
        <StatCard label="Total Students" value={String(stats?.totalStudents ?? 0)} sub="Across Subjects" icon={Users} />
        <StatCard label="Pending Reviews" value={String(stats?.pendingReviews ?? 0)} sub="Assignments" icon={FileText} />
        <StatCard label="Avg. Attendance" value={stats?.avgAttendance || "0%"} sub="This Month" icon={Calendar} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Dynamic Today's Classes Table */}
        <div className="lg:col-span-2">
          <SectionCard
            title="Today's Classes"
            action={
              <button onClick={() => navigate("faculty-classes")} className="text-xs text-teal-800 font-semibold hover:underline">
                Full Timetable
              </button>
            }
          >
            <table className="w-full">
              <Th cols={["Time", "Subject", "Room", "Batch", "Students"]} />
              <tbody>
                {todayClasses && todayClasses.length > 0 ? (
                  todayClasses.map((c, i) => (
                    <tr key={i} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3 px-4 text-sm font-semibold text-teal-950">{c.time}</td>
                      <td className="py-3 px-4 text-sm font-medium text-slate-900">{c.subject}</td>
                      <td className="py-3 px-4 text-sm text-slate-600">{c.room}</td>
                      <td className="py-3 px-4 text-sm text-slate-600">{c.batch}</td>
                      <td className="py-3 px-4 text-sm text-slate-600">{c.studentCount}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-xs text-slate-400">
                      No classes scheduled for today.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </SectionCard>
        </div>

        {/* Quick Actions */}
        <SectionCard title="Quick Actions">
          <div className="p-3 space-y-2">
            {[
              { label: "Mark Attendance", icon: CheckCircle, page: "faculty-attendance", count: quickActionCounts?.pendingAttendance },
              { label: "Create Assignment", icon: Plus, page: "faculty-assignments", count: quickActionCounts?.pendingAssignmentReviews },
              { label: "Enter Marks", icon: ClipboardList, page: "faculty-marks", count: quickActionCounts?.pendingMarksEntry },
              { label: "View Analytics", icon: BarChart2, page: "faculty-analytics", count: null }
            ].map((a) => (
              <button
                key={a.label}
                onClick={() => navigate(a.page)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl border border-slate-200 hover:border-teal-300 hover:bg-teal-50 transition-all text-left"
              >
                <div className="flex items-center gap-3">
                  <a.icon size={14} className="text-teal-950" />
                  <span className="text-sm font-medium text-slate-700">{a.label}</span>
                </div>
                {a.count ? (
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
                    {a.count}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
