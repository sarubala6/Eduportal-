import { useState, useEffect } from "react";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { hodService } from "../../../api/hodService.js";

export function HodFacultyList({ navigate }) {
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchFaculty = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await hodService.getFaculty();
      setFaculty(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching department faculty:", err);
      setError("Unable to load department faculty list.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, []);

  if (loading) return <LoadingSpinner message="Loading Department Faculty..." />;
  if (error) return <ErrorState message={error} onRetry={fetchFaculty} />;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr title="Department Faculty Overview" breadcrumb={[{ label: "HOD Portal" }, { label: "Faculty Members" }]} navigate={navigate} />

      <SectionCard title="Faculty Members in Your Department">
        <table className="w-full">
          <Th cols={["ID", "Name", "Email Address", "Department", "Status"]} />
          <tbody>
            {faculty.length > 0 ? (
              faculty.map((f) => (
                <tr key={f.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3 px-4 text-sm font-semibold text-teal-950">{f.id}</td>
                  <td className="py-3 px-4 text-sm font-medium text-slate-900">{f.name}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{f.email}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{f.dept || f.department || "Computer Science"}</td>
                  <td className="py-3 px-4 text-sm">
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
                      {f.status || "Active"}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="py-6 text-center text-xs text-slate-400">
                  No faculty members found for your department.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </SectionCard>
    </div>
  );
}
