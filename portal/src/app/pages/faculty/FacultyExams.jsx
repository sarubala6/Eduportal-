import { useState, useEffect } from "react";
import { Badge } from "../../components/common/Badge.jsx";
import { ExportBtn } from "../../components/common/ExportBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { facultyService } from "../../../api/facultyService.js";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";

export function FacultyExams({ navigate }) {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    facultyService.getExams().then(data => {
      if (Array.isArray(data)) setExams(data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading exam schedules from MySQL..." />;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr title="Exams" breadcrumb={[{ label: "Faculty Portal" }, { label: "Exams" }]} navigate={navigate} action={<ExportBtn navigate={navigate} />} />
      <SectionCard title="Exam Schedule">
        <table className="w-full">
          <Th cols={["Subject", "Date", "Time", "Room", "Type", "Status"]} />
          <tbody>
            {exams && exams.length > 0 ? (
              exams.map((e, idx) => (
                <tr key={e.id || idx} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3.5 px-4 text-sm font-medium text-slate-900">{e.subject}</td>
                  <td className="py-3.5 px-4 text-sm text-slate-600">{e.date}</td>
                  <td className="py-3.5 px-4 text-sm text-slate-600">{e.time || "10:00 AM"}</td>
                  <td className="py-3.5 px-4 text-sm text-slate-600">{e.room || "Hall B3"}</td>
                  <td className="py-3.5 px-4 text-sm text-slate-600">{e.type || "Mid-Term"}</td>
                  <td className="py-3.5 px-4"><Badge text={e.status || "Upcoming"} /></td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="py-8 text-center">
                  <EmptyState title="No Scheduled Exams" description="Upcoming exams will be listed here when scheduled." />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </SectionCard>
    </div>
  );
}
