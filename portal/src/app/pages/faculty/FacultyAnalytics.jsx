import { useState, useEffect } from "react";
import {
  BarChart2,
  CheckCircle,
  TrendingUp,
  Star
} from "lucide-react";
import { ExportBtn } from "../../components/common/ExportBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { facultyService } from "../../../api/facultyService.js";
import { NAVY } from "../../data/themeConfig.js";

export function FacultyAnalytics({ navigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await facultyService.getAnalytics();
      setData(res);
    } catch (err) {
      console.error("Failed to load faculty analytics:", err);
      setError("Failed to fetch analytics from MySQL: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) return <LoadingSpinner message="Fetching live performance analytics from MySQL database..." />;
  if (error && !data) return <ErrorState message={error} onRetry={fetchAnalytics} />;

  const gradeDist = data?.gradeDistribution || [];
  const attTrend = data?.attendanceTrend || [];

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr title="Performance Analytics" breadcrumb={[{ label: "Faculty Portal" }, { label: "Analytics" }]} navigate={navigate} action={<ExportBtn navigate={navigate} />} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Avg. Class Score" value={data?.avgScore || "0.0"} sub="Data Structures" icon={BarChart2} />
        <StatCard label="Pass Rate" value={data?.passRate || "0%"} sub="Current Semester" icon={TrendingUp} />
        <StatCard label="Top Score" value={data?.topScore || "0/100"} sub="Top Performer" icon={Star} />
        <StatCard label="On-Time Submissions" value={data?.onTimeSubmissions || "0%"} sub="Assignments" icon={CheckCircle} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Grade Distribution — Data Structures">
          <div className="p-6 space-y-4">
            {gradeDist.map((g) => (
              <div key={g.grade}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-700 font-medium">{g.grade}</span>
                  <span className="text-slate-500 text-xs">{g.count} students ({g.pct}%)</span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-3 rounded-full" style={{ width: `${Math.max(5, g.pct * 2.5)}%`, background: g.color || NAVY }} />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
        <SectionCard title="Attendance Trend — Last 3 Months">
          <div className="p-6 space-y-5">
            {attTrend.map((m) => (
              <div key={m.m}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-700 font-medium">{m.m}</span>
                  <span className="font-bold text-slate-900">{m.p}% <span className="text-slate-400 font-normal text-xs">({m.c} classes)</span></span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-3 rounded-full" style={{ width: `${m.p}%`, background: NAVY }} />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
