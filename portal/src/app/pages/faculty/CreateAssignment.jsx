import { useState, useEffect } from "react";
import { ArrowLeft, AlertCircle, Calendar, Award, FileText, CheckCircle, Info } from "lucide-react";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { assignmentService } from "../../../api/assignmentService.js";
import { facultyService } from "../../../api/facultyService.js";

export function CreateAssignment({ navigate, showToast }) {
  const facultyEmail = localStorage.getItem("userEmail") || "faculty@kce.ac.in";

  const [department, setDepartment] = useState("Computer Science");
  const [assignedCourses, setAssignedCourses] = useState([]);
  const [loadingTimetable, setLoadingTimetable] = useState(true);

  const [form, setForm] = useState({
    subject: "",
    year: "2nd Year",
    semester: "3",
    title: "",
    description: "",
    dueDate: "",
    maxMarks: 100,
    allowLate: false,
    file: null
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    async function loadFacultyData() {
      try {
        const res = await facultyService.getFacultySubjects(facultyEmail);
        let subjectsList = [];
        if (Array.isArray(res) && res.length > 0) {
          subjectsList = res;
        } else {
          const tt = await facultyService.getFacultyTimetable(facultyEmail);
          if (Array.isArray(tt) && tt.length > 0) {
            subjectsList = Array.from(new Set(tt.map(r => JSON.stringify({
              subject: r.subject,
              department: r.department,
              yearOfStudy: r.year_of_study ? `${r.year_of_study}${r.year_of_study === 1 ? 'st' : r.year_of_study === 2 ? 'nd' : r.year_of_study === 3 ? 'rd' : 'th'} Year` : "2nd Year",
              semester: String(r.semester || "3")
            })))).map(s => JSON.parse(s));
          }
        }

        if (subjectsList.length > 0) {
          setAssignedCourses(subjectsList);
          const first = subjectsList[0];
          const firstSubj = first.subject || first.subjectName || "";
          const firstDept = first.department || "Computer Science";
          const firstYr = first.yearOfStudy || first.year || "2nd Year";
          const firstSem = first.semester ? String(first.semester) : "3";

          setDepartment(firstDept);
          setForm(f => ({
            ...f,
            subject: firstSubj,
            year: firstYr,
            semester: firstSem
          }));
        } else {
          const defaults = [
            { subject: "Data Structures", department: "Computer Science", yearOfStudy: "2nd Year", semester: "3" },
            { subject: "Database Management Systems", department: "Computer Science", yearOfStudy: "2nd Year", semester: "3" }
          ];
          setAssignedCourses(defaults);
          setDepartment("Computer Science");
          setForm(f => ({
            ...f,
            subject: "Data Structures",
            year: "2nd Year",
            semester: "3"
          }));
        }
      } catch (err) {
        console.error("Failed to load faculty subjects:", err);
      } finally {
        setLoadingTimetable(false);
      }
    }
    loadFacultyData();
  }, [facultyEmail]);

  const handleSubjectChange = (e) => {
    const selectedSub = e.target.value;
    const matched = assignedCourses.find(c => (c.subject === selectedSub || c.subjectName === selectedSub));
    if (matched) {
      const deptVal = matched.department || department;
      const yrVal = matched.yearOfStudy || matched.year || "2nd Year";
      const semVal = matched.semester ? String(matched.semester) : "3";

      setDepartment(deptVal);
      setForm(f => ({
        ...f,
        subject: selectedSub,
        year: yrVal,
        semester: semVal
      }));
    } else {
      setForm(f => ({ ...f, subject: selectedSub }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setErrorMsg("Assignment Title is required.");
      return;
    }
    if (!form.dueDate) {
      setErrorMsg("Due Date is required.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      if (form.file) {
        const formData = new FormData();
        formData.append("title", form.title.trim());
        formData.append("description", form.description.trim());
        formData.append("department", department);
        formData.append("year_of_study", form.year);
        formData.append("semester", form.semester);
        formData.append("subject", form.subject);
        formData.append("dueDate", form.dueDate);
        formData.append("maxMarks", form.maxMarks);
        formData.append("allowLate", form.allowLate ? "true" : "false");
        formData.append("file", form.file);

        await assignmentService.createAssignment(formData);
      } else {
        const payload = {
          title: form.title.trim(),
          description: form.description.trim(),
          department,
          year_of_study: form.year,
          semester: form.semester,
          subject: form.subject,
          dueDate: form.dueDate,
          maxMarks: Number(form.maxMarks) || 100,
          allowLate: form.allowLate,
          facultyEmail
        };

        await assignmentService.createAssignment(payload);
      }

      showToast?.("Assignment published successfully!");
      navigate("faculty-assignments");
    } catch (err) {
      console.error("Create assignment error:", err);
      const msg = err.response?.data?.error || err.message || "Failed to publish assignment.";
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }} className="max-w-3xl mx-auto pb-12">
      <PageHdr
        title="Create Assignment"
        breadcrumb={[
          { label: "Faculty Portal" },
          { label: "Assignments", onClick: () => navigate("faculty-assignments") },
          { label: "Create" }
        ]}
        navigate={navigate}
        action={
          <button
            onClick={() => navigate("faculty-assignments")}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all"
          >
            <ArrowLeft size={14} /> Back to Assignments
          </button>
        }
      />

      {errorMsg && (
        <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700 flex items-center gap-2">
          <AlertCircle size={16} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <SectionCard title="Publish New Assignment for Students">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Subject Dropdown & Auto-Filled Year + Semester */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Assigned Subject</label>
              <select
                value={form.subject}
                onChange={handleSubjectChange}
                disabled={loadingTimetable}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-bold outline-none focus:border-teal-600 bg-white"
              >
                {assignedCourses.map((c, idx) => {
                  const val = c.subject || c.subjectName || "";
                  return (
                    <option key={idx} value={val}>
                      {val}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Year of Study</label>
              <select
                value={form.year}
                onChange={(e) => setForm(prev => ({ ...prev, year: e.target.value }))}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-900 outline-none focus:border-teal-600 bg-white"
              >
                {["1st Year", "2nd Year", "3rd Year", "4th Year"].map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Semester</label>
              <select
                value={form.semester}
                onChange={(e) => setForm(prev => ({ ...prev, semester: e.target.value }))}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-900 outline-none focus:border-teal-600 bg-white"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                  <option key={s} value={String(s)}>Semester {s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Dynamic Target Audience Banner */}
          <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 font-semibold flex items-center gap-2">
            <Info size={16} className="text-blue-600 shrink-0" />
            <span>
              This assignment will be sent to all <strong className="text-blue-950">{department}</strong> <strong className="text-blue-950">{form.year}</strong> Semester <strong className="text-blue-950">{form.semester}</strong> students.
            </span>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Assignment Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. B-Tree Indexing Implementation & Analysis"
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-teal-600 font-semibold"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Description & Instructions</label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Enter detailed problem statement and submission guidelines..."
              className="w-full border border-slate-300 rounded-xl p-3 text-xs outline-none focus:border-teal-600 font-medium"
            />
          </div>

          {/* Grid: Due Date & Max Marks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Due Date & Time</label>
              <input
                type="datetime-local"
                required
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-bold outline-none focus:border-teal-600 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Max Marks</label>
              <input
                type="number"
                min="1"
                max="500"
                value={form.maxMarks}
                onChange={(e) => setForm({ ...form, maxMarks: e.target.value })}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-bold outline-none focus:border-teal-600 bg-white"
              />
            </div>
          </div>

          {/* Allow Late Submission Toggle */}
          <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <div>
              <div className="text-xs font-bold text-slate-800">Allow Late Submission</div>
              <div className="text-[11px] text-slate-500 font-medium">If enabled, students can submit past the due date with a "Late" badge.</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={form.allowLate}
                onChange={(e) => setForm({ ...form, allowLate: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-teal-700"></div>
            </label>
          </div>

          {/* Optional Attachment Upload */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Attachment (Optional File, PDF/DOCX/JPG/PNG max 5MB)</label>
            <input
              type="file"
              accept=".pdf,.docx,.jpg,.png"
              onChange={(e) => setForm({ ...form, file: e.target.files?.[0] || null })}
              className="w-full border border-slate-300 rounded-xl p-2 text-xs text-slate-600 bg-white"
            />
          </div>

          {/* Submit & Cancel Actions */}
          <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-3 bg-teal-800 hover:bg-teal-900 text-white font-bold text-xs rounded-xl shadow-xs transition-all disabled:opacity-50"
            >
              {submitting ? "Publishing Assignment..." : "Publish Assignment"}
            </button>
            <button
              type="button"
              onClick={() => navigate("faculty-assignments")}
              className="px-6 py-3 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold text-xs rounded-xl transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      </SectionCard>
    </div>
  );
}
