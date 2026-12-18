import { useState, useEffect } from "react";
import { Users, Calendar, Plus, BookOpen, Trash2, Award } from "lucide-react";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { hodService } from "../../../api/hodService.js";
import { NAVY } from "../../data/mockData.jsx";

export function HodDashboard({ navigate }) {
  const [faculty, setFaculty] = useState([]);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const userName = localStorage.getItem("userName") || "HOD";
  const userEmail = localStorage.getItem("userEmail") || "";

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [fData, sData, cData] = await Promise.all([
        hodService.getFaculty(),
        hodService.getStudents(),
        hodService.getClasses()
      ]);
      setFaculty(Array.isArray(fData) ? fData : []);
      setStudents(Array.isArray(sData) ? sData : []);
      setClasses(Array.isArray(cData) ? cData : []);
    } catch (err) {
      console.error("Error loading HOD dashboard:", err);
      setError("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteClass = async (id) => {
    if (!window.confirm("Are you sure you want to remove this class period assignment?")) return;
    try {
      await hodService.deleteClass(id);
      fetchData();
    } catch (err) {
      alert("Failed to delete class assignment.");
    }
  };

  if (loading) return <LoadingSpinner message="Loading HOD Department Dashboard..." />;
  if (error) return <ErrorState message={error} onRetry={fetchData} />;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr title="HOD Dashboard" breadcrumb={[{ label: "HOD Portal" }, { label: "Dashboard" }]} navigate={navigate} />

      {/* HOD Welcome Banner */}
      <div className="rounded-2xl p-6 mb-6 relative overflow-hidden" style={{ background: NAVY }}>
        <div className="relative z-10">
          <div className="text-teal-300 text-sm mb-1">Head of Department Workspace 👋</div>
          <h2 className="text-white text-2xl font-bold mb-1" style={{ fontFamily: "Lexend, sans-serif" }}>
            {userName}
          </h2>
          <p className="text-teal-300 text-sm">
            {userEmail} · Department Overview & Timetable Management
          </p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatCard label="Department Faculty" value={String(faculty.length)} sub="Active Educators" icon={Award} />
        <StatCard label="Department Students" value={String(students.length)} sub="Enrolled Students" icon={Users} />
        <StatCard label="Classes Assigned" value={String(classes.length)} sub="Timetable Slots" icon={Calendar} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Classes Assigned List */}
        <div className="lg:col-span-2">
          <SectionCard
            title="Department Timetable & Class Allocations"
            action={
              <button
                onClick={() => navigate("hod-assign-classes")}
                className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-teal-800 text-white font-semibold hover:bg-teal-900 transition-all"
              >
                <Plus size={14} /> Assign Class
              </button>
            }
          >
            <table className="w-full">
              <Th cols={["Time Slot", "Subject / Code", "Faculty", "Batch / Room", "Actions"]} />
              <tbody>
                {classes.length > 0 ? (
                  classes.map((c) => (
                    <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3 px-4 text-sm font-semibold text-teal-950">{c.time}</td>
                      <td className="py-3 px-4 text-sm font-medium text-slate-900">
                        {c.subject} <span className="text-xs text-slate-400">({c.course_code || c.code})</span>
                      </td>
                      <td className="py-3 px-4 text-sm text-slate-700">{c.faculty_name || c.faculty_id}</td>
                      <td className="py-3 px-4 text-sm text-slate-600">
                        {c.batch} · {c.room}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <button
                          onClick={() => handleDeleteClass(c.id)}
                          className="text-red-500 hover:text-red-700 p-1"
                          title="Remove Assignment"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-xs text-slate-400">
                      No classes assigned yet. Click "Assign Class" above to set timetable slots for your department faculty.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </SectionCard>
        </div>

        {/* Quick Links */}
        <SectionCard title="HOD Quick Actions">
          <div className="p-3 space-y-2">
            {[
              { label: "Assign Subject to Faculty", icon: Plus, page: "hod-assign-classes" },
              { label: "View Department Faculty", icon: Award, page: "hod-faculty" },
              { label: "View Department Students", icon: Users, page: "hod-students" }
            ].map((a) => (
              <button
                key={a.label}
                onClick={() => navigate(a.page)}
                className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl border border-slate-200 hover:border-teal-300 hover:bg-teal-50 transition-all text-left"
              >
                <div className="flex items-center gap-3">
                  <a.icon size={16} className="text-teal-950" />
                  <span className="text-sm font-medium text-slate-800">{a.label}</span>
                </div>
              </button>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
