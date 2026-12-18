import { useState, useEffect } from "react";
import {
  BookOpen,
  Calendar,
  Award,
  FileText,
  Upload,
  BarChart2,
  MessageSquare,
  Briefcase,
  Bot,
  GraduationCap
} from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { studentService } from "../../../api/studentService.js";
import { NAVY } from "../../data/themeConfig.js";

export function StudentDashboard({ navigate }) {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [upcomingExams, setUpcomingExams] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [profData, statsData, examsData, assignData, notifData] = await Promise.all([
        studentService.getProfile(),
        studentService.getDashboardStats(),
        studentService.getUpcomingExams(),
        studentService.getAssignments(),
        studentService.getNotifications()
      ]);

      setProfile(profData);
      setStats(statsData);
      setUpcomingExams(Array.isArray(examsData) ? examsData : []);
      setAssignments(Array.isArray(assignData) ? assignData : []);
      setNotifications(
        Array.isArray(notifData)
          ? notifData
          : Array.isArray(notifData?.notifications)
          ? notifData.notifications
          : []
      );
    } catch (err) {
      console.error("Failed to load student dashboard:", err);
      setError("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) return <LoadingSpinner message="Loading Student Dashboard from API..." />;
  if (error) return <ErrorState message={error} onRetry={fetchDashboardData} />;

  const pendingAssignmentsCount = assignments.filter(
    (a) => (a.status || "").toLowerCase() === "pending"
  ).length;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr title="Dashboard" breadcrumb={[{ label: "Student Portal" }, { label: "Dashboard" }]} navigate={navigate} />

      {/* Welcome Header - Real Profile Data */}
      <div className="rounded-2xl p-6 mb-6 relative overflow-hidden" style={{ background: NAVY }}>
        <div className="absolute -right-8 -top-8 opacity-[0.07]">
          <GraduationCap size={180} className="text-white" />
        </div>
        <div className="relative z-10">
          <div className="text-teal-300 text-sm mb-1">Good Morning, Welcome back 👋</div>
          <h2 className="text-white text-2xl font-bold mb-1" style={{ fontFamily: "Lexend, sans-serif" }}>
            {profile?.name || "Student"}
          </h2>
          <p className="text-teal-300 text-sm">
            {profile?.program || "B.Tech"} · {profile?.year || "1st Year"} · Roll No: {profile?.rollNo || profile?.id || "N/A"} · {profile?.department || profile?.dept || "Computer Science"}
          </p>
        </div>
      </div>

      {/* Real Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Attendance" value={stats?.attendancePercent || stats?.attendancePercentage || "0%"} sub="This Semester" icon={Calendar} />
        <StatCard label="Assignments Due" value={String(stats?.assignmentsDue ?? pendingAssignmentsCount)} sub="Pending Action" icon={FileText} />
        <StatCard label="Upcoming Exams" value={String(upcomingExams.length)} sub="Scheduled" icon={BookOpen} />
        <StatCard label="Current CGPA" value={String(profile?.cgpa || stats?.cgpa || "0.00")} sub={profile?.semester || "Semester"} icon={Award} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        {/* Real Upcoming Exams Table */}
        <div className="lg:col-span-2">
          <SectionCard
            title="Upcoming Exams"
            action={
              <button onClick={() => navigate("student-exams")} className="text-xs text-teal-800 font-semibold hover:underline">
                View All
              </button>
            }
          >
            <table className="w-full">
              <Th cols={["Subject", "Date", "Time", "Room", "Type"]} />
              <tbody>
                {upcomingExams && upcomingExams.length > 0 ? (
                  upcomingExams.map((e, idx) => (
                    <tr
                      key={e.id || idx}
                      className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors"
                      onClick={() => navigate("student-exams")}
                    >
                      <td className="py-3 px-4 text-sm font-medium text-slate-900">{e.subject || e.title}</td>
                      <td className="py-3 px-4 text-sm text-slate-600">{e.date || e.exam_date || e.dueDate || "TBA"}</td>
                      <td className="py-3 px-4 text-sm text-slate-600">{e.time || e.start_time || "10:00 AM"}</td>
                      <td className="py-3 px-4 text-sm text-slate-600">{e.room || "Hall A-101"}</td>
                      <td className="py-3 px-4"><Badge text={e.type || e.exam_type || "Exam"} /></td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-xs text-slate-400">
                      No upcoming exams.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </SectionCard>
        </div>

        {/* Real Notifications Panel */}
        <SectionCard
          title="Notifications"
          action={
            <span className="w-5 h-5 rounded-full bg-red-100 text-red-600 text-xs flex items-center justify-center font-bold">
              {notifications ? notifications.filter(n => !n.isRead).length : 0}
            </span>
          }
        >
          {notifications && notifications.length > 0 ? (
            notifications.map((n, i) => (
              <div
                key={n.id || i}
                onClick={() => navigate("notification-details")}
                className={`px-4 py-3 border-b border-slate-100 last:border-0 cursor-pointer hover:bg-slate-50 transition-colors ${
                  !n.isRead ? "bg-teal-50/40" : ""
                }`}
              >
                <div className={`text-xs ${!n.isRead ? "font-semibold text-slate-900" : "text-slate-600"}`}>
                  {n.title || n.event}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">{n.timestamp || n.date}</div>
              </div>
            ))
          ) : (
            <div className="p-4 text-center text-xs text-slate-400">No new notifications.</div>
          )}
        </SectionCard>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-5">
        <SectionCard title="Quick Actions">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 p-4">
            {[
              { label: "Upload Assignment", icon: Upload, page: "upload-assignment" },
              { label: "Apply Scholarship", icon: Award, page: "scholarship-apply" },
              { label: "View Results", icon: BarChart2, page: "student-exams" },
              { label: "Submit Grievance", icon: MessageSquare, page: "complaint-submit" },
              { label: "Track Internship", icon: Briefcase, page: "application-status" },
              { label: "AI Assistant", icon: Bot, page: "student-ai" }
            ].map((a) => (
              <button
                key={a.label}
                onClick={() => navigate(a.page)}
                className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 hover:border-teal-300 hover:bg-teal-50 transition-all text-left"
              >
                <a.icon size={15} className="text-teal-950 flex-shrink-0" />
                <span className="text-xs font-medium text-slate-700">{a.label}</span>
              </button>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
