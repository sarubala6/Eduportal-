import { useState, useEffect } from "react";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { hodService } from "../../../api/hodService.js";
import { Toast } from "../../components/common/Toast.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";

export function HodAssignClasses({ navigate }) {
  const [facultyList, setFacultyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const [form, setForm] = useState({
    facultyId: "",
    subject: "",
    courseCode: "",
    batch: "CSE 2nd Year",
    room: "Hall A-101",
    timeSlot: "09:00 AM - 10:00 AM",
    dayOfWeek: "Monday"
  });

  useEffect(() => {
    hodService.getFaculty()
      .then(data => {
        const list = Array.isArray(data) ? data : [];
        setFacultyList(list);
        if (list.length > 0) {
          setForm(prev => ({ ...prev, facultyId: list[0].id }));
        }
      })
      .catch(err => console.error("Error fetching faculty for HOD:", err))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.facultyId || !form.subject || !form.courseCode) {
      setToast({ message: "Please fill in all required fields (Faculty, Subject, Course Code).", type: "error" });
      return;
    }
    setSubmitting(true);
    try {
      await hodService.assignClass(form);
      setToast({ message: "Class period assigned successfully!", type: "success" });
      setTimeout(() => navigate("hod-dashboard"), 1200);
    } catch (err) {
      console.error("Error assigning class:", err);
      setToast({ message: "Failed to assign class. Please try again.", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading Faculty List..." />;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr title="Assign Class & Timetable" breadcrumb={[{ label: "HOD Portal" }, { label: "Assign Class" }]} navigate={navigate} />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="max-w-2xl mx-auto">
        <SectionCard title="Assign Subject / Timetable Slot to Faculty">
          <form onSubmit={handleSubmit} className="p-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Select Department Faculty *</label>
              <select
                value={form.facultyId}
                onChange={e => setForm({ ...form, facultyId: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-teal-500"
                required
              >
                {facultyList.length > 0 ? (
                  facultyList.map(f => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.email})
                    </option>
                  ))
                ) : (
                  <option value="">No faculty members found in department</option>
                )}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Data Structures & Algorithms"
                  value={form.subject}
                  onChange={e => setForm({ ...form, subject: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-teal-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Course Code *</label>
                <input
                  type="text"
                  placeholder="e.g. CS301"
                  value={form.courseCode}
                  onChange={e => setForm({ ...form, courseCode: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-teal-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Batch / Year</label>
                <input
                  type="text"
                  placeholder="e.g. CSE 2nd Year"
                  value={form.batch}
                  onChange={e => setForm({ ...form, batch: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Classroom / Hall</label>
                <input
                  type="text"
                  placeholder="e.g. Hall A-101"
                  value={form.room}
                  onChange={e => setForm({ ...form, room: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-teal-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Time Slot</label>
                <input
                  type="text"
                  placeholder="e.g. 09:00 AM - 10:00 AM"
                  value={form.timeSlot}
                  onChange={e => setForm({ ...form, timeSlot: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Day of Week</label>
                <select
                  value={form.dayOfWeek}
                  onChange={e => setForm({ ...form, dayOfWeek: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-teal-500"
                >
                  {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => navigate("hod-dashboard")}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-sm font-semibold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-teal-800 text-white rounded-lg text-sm font-semibold hover:bg-teal-900 disabled:opacity-50"
              >
                {submitting ? "Assigning..." : "Assign Class Period"}
              </button>
            </div>
          </form>
        </SectionCard>
      </div>
    </div>
  );
}
