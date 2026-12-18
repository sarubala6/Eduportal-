import { useState, useEffect, useMemo } from "react";
import { Calendar, Plus, Edit, Trash2, Clock, BookOpen, User, Filter, AlertCircle, Upload, Download, CheckCircle } from "lucide-react";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { NavyBtn } from "../../components/common/NavyBtn.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { Badge } from "../../components/common/Badge.jsx";
import { adminService } from "../../../api/adminService.js";

const DEPARTMENTS = [
  "Computer Science",
  "Information Technology",
  "Electronics and Communication",
  "Electrical and Electronics",
  "Mechanical Engineering",
  "Civil Engineering"
];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const getSemestersForYear = (yrStr) => {
  const yr = parseInt(String(yrStr).replace(/\D/g, "") || "1");
  if (yr === 1) return [1, 2];
  if (yr === 2) return [3, 4];
  if (yr === 3) return [5, 6];
  if (yr === 4) return [7, 8];
  return [1, 2, 3, 4, 5, 6, 7, 8];
};

export function AdminTimetable({ navigate }) {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter Header State
  const [selectedDept, setSelectedDept] = useState("Computer Science");
  const [selectedYear, setSelectedYear] = useState("2");
  const [selectedSem, setSelectedSem] = useState("3");

  // Modal State for Single Slot
  const [showModal, setShowModal] = useState(false);
  const [editSlot, setEditSlot] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");

  // Modal State for Bulk CSV Upload
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkFile, setBulkFile] = useState(null);
  const [uploadingBulk, setUploadingBulk] = useState(false);
  const [bulkReport, setBulkReport] = useState(null);

  const [modalSubjects, setModalSubjects] = useState([]);
  const [modalFaculty, setModalFaculty] = useState([]);

  const [form, setForm] = useState({
    department: "Computer Science",
    year_of_study: "2",
    semester: "3",
    section: "A",
    room: "A-101",
    day_of_week: "Monday",
    start_time: "09:00 AM",
    end_time: "10:00 AM",
    subject_code: "",
    subject_name: "",
    subject: "",
    faculty_id: "",
    faculty_name: ""
  });

  const fetchTimetable = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getTimetable({ department: selectedDept, year: selectedYear, semester: selectedSem });
      if (Array.isArray(data)) setTimetable(data);
    } catch (err) {
      console.error("Failed to load timetable data:", err);
      setError("Unable to load timetable from MySQL database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimetable();
  }, [selectedDept, selectedYear, selectedSem]);

  // Year change in filter syncs available semester
  const handleFilterYearChange = (newYear) => {
    setSelectedYear(newYear);
    const validSems = getSemestersForYear(newYear);
    if (!validSems.includes(parseInt(selectedSem))) {
      setSelectedSem(String(validSems[0]));
    }
  };

  // Dependent Dropdowns Re-fetch Effect when Form Department or Semester changes
  useEffect(() => {
    if (showModal && form.department) {
      adminService.getSubjects({ department: form.department, semester: form.semester })
        .then(res => {
          if (Array.isArray(res)) {
            setModalSubjects(res);
            if (res.length > 0 && !editSlot) {
              const firstSubj = res[0];
              const sCode = firstSubj.subject_code || firstSubj.code || "";
              const sName = firstSubj.subject_name || firstSubj.name || "";
              const fullLabel = sCode ? `${sCode} - ${sName}` : sName;
              setForm(prev => ({
                ...prev,
                subject_code: sCode,
                subject_name: sName,
                subject: fullLabel
              }));
            }
          }
        })
        .catch(err => console.error("Error fetching modal subjects:", err));

      adminService.getFaculty({ department: form.department })
        .then(res => {
          if (Array.isArray(res)) {
            setModalFaculty(res);
            if (res.length > 0 && !editSlot) {
              const firstFac = res[0];
              setForm(prev => ({
                ...prev,
                faculty_id: firstFac.id || firstFac.empId || "",
                faculty_name: firstFac.name || ""
              }));
            } else if (res.length === 0 && !editSlot) {
              setForm(prev => ({
                ...prev,
                faculty_id: "",
                faculty_name: ""
              }));
            }
          }
        })
        .catch(err => console.error("Error fetching modal faculty:", err));
    }
  }, [form.department, form.semester, showModal]);

  const openAddModal = () => {
    setEditSlot(null);
    const sems = getSemestersForYear(selectedYear);
    setForm({
      department: selectedDept !== "All Departments" ? selectedDept : "Computer Science",
      year_of_study: selectedYear || "2",
      semester: String(sems[0]),
      section: "A",
      room: "A-101",
      day_of_week: "Monday",
      start_time: "09:00 AM",
      end_time: "10:00 AM",
      subject_code: "",
      subject_name: "",
      subject: "",
      faculty_id: "",
      faculty_name: ""
    });
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (slot) => {
    setEditSlot(slot);
    setForm({
      department: slot.department || selectedDept,
      year_of_study: String(slot.year_of_study || selectedYear),
      semester: String(slot.semester || selectedSem),
      section: slot.section || "A",
      room: slot.room || "A-101",
      day_of_week: slot.day_of_week || "Monday",
      start_time: slot.start_time || "09:00 AM",
      end_time: slot.end_time || "10:00 AM",
      subject_code: slot.subject_code || "",
      subject_name: slot.subject_name || "",
      subject: slot.subject || "",
      faculty_id: slot.faculty_id || "",
      faculty_name: slot.faculty_name || ""
    });
    setFormError("");
    setShowModal(true);
  };

  const handleFormYearChange = (yr) => {
    const validSems = getSemestersForYear(yr);
    setForm(prev => ({
      ...prev,
      year_of_study: yr,
      semester: String(validSems[0])
    }));
  };

  const handleSubjectSelect = (subCode) => {
    const s = modalSubjects.find(sub => (sub.subject_code || sub.code) === subCode || sub.name === subCode);
    if (s) {
      const codeStr = s.subject_code || s.code || "";
      const nameStr = s.subject_name || s.name || "";
      const label = codeStr ? `${codeStr} - ${nameStr}` : nameStr;
      setForm(prev => ({
        ...prev,
        subject_code: codeStr,
        subject_name: nameStr,
        subject: label
      }));
    } else {
      setForm(prev => ({ ...prev, subject: subCode }));
    }
  };

  const handleFacultySelect = (facId) => {
    const fac = modalFaculty.find(f => String(f.id) === String(facId) || String(f.empId) === String(facId));
    setForm(prev => ({
      ...prev,
      faculty_id: facId,
      faculty_name: fac ? fac.name : ""
    }));
  };

  const handleSubmitSlot = async (e) => {
    e.preventDefault();
    if (!form.department || !form.day_of_week || !form.start_time || !form.end_time || !form.subject) {
      setFormError("Please fill in all required slot details.");
      return;
    }
    if (!form.faculty_id && modalFaculty.length > 0) {
      setFormError("Please select a Faculty from the dropdown.");
      return;
    }

    setFormLoading(true);
    setFormError("");

    try {
      if (editSlot) {
        await adminService.updateTimetableSlot(editSlot.id, form);
      } else {
        await adminService.createTimetableSlot(form);
      }
      if (form.department) setSelectedDept(form.department);
      if (form.year_of_study) setSelectedYear(String(form.year_of_study));
      if (form.semester) setSelectedSem(String(form.semester));

      setShowModal(false);
      await fetchTimetable();
    } catch (err) {
      setFormError(err.response?.data?.message || err.response?.data?.error || err.message || "Failed to save timetable slot.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteSlot = async (id, subjectName) => {
    if (window.confirm(`Delete timetable slot for "${subjectName}"?`)) {
      try {
        await adminService.deleteTimetableSlot(id);
        await fetchTimetable();
      } catch (err) {
        alert("Failed to delete slot: " + (err.response?.data?.error || err.message));
      }
    }
  };

  const handleBulkUpload = async () => {
    if (!bulkFile) {
      alert("Please select a CSV file to upload.");
      return;
    }
    setUploadingBulk(true);
    setBulkReport(null);

    try {
      const res = await adminService.bulkUploadTimetable(bulkFile);
      setBulkReport(res);
      await fetchTimetable();
    } catch (err) {
      console.error("Bulk upload error:", err);
      const msg = err.response?.data?.error || err.message || "Failed to process CSV file.";
      alert(msg);
    } finally {
      setUploadingBulk(false);
    }
  };

  const filteredSlots = useMemo(() => {
    return timetable.filter(s => {
      const dMatch = !selectedDept || selectedDept === "All Departments" || (s.department || "").toLowerCase().includes(selectedDept.toLowerCase());
      const yVal = parseInt(String(s.year_of_study).replace(/\D/g, "") || "0");
      const filterYVal = parseInt(String(selectedYear).replace(/\D/g, "") || "0");
      const yMatch = !selectedYear || yVal === filterYVal || String(s.year_of_study) === String(selectedYear);
      const sMatch = !selectedSem || String(s.semester) === String(selectedSem);
      return dMatch && yMatch && sMatch;
    });
  }, [timetable, selectedDept, selectedYear, selectedSem]);

  if (loading && timetable.length === 0) return <LoadingSpinner message="Loading live timetable from MySQL..." />;
  if (error && timetable.length === 0) return <ErrorState message={error} onRetry={fetchTimetable} />;

  const availableSemesters = getSemestersForYear(selectedYear);

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="Timetable Management"
        breadcrumb={[{ label: "Admin Portal" }, { label: "Timetable Management" }]}
        navigate={navigate}
        action={
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setBulkReport(null); setBulkFile(null); setShowBulkModal(true); }}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all"
            >
              <Upload size={14} /> Bulk Upload CSV
            </button>
            <NavyBtn label="Add Timetable Slot" icon={Plus} onClick={openAddModal} />
          </div>
        }
      />

      {/* Filter Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-6 shadow-sm flex flex-wrap items-center gap-4 justify-between">
        <div className="flex items-center gap-2 text-slate-700 font-bold text-sm">
          <Filter size={16} className="text-teal-700" /> Filter Timetable:
        </div>

        <div className="flex flex-wrap gap-4 items-center flex-1">
          {/* Department Select */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-500">Department:</label>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 outline-none focus:border-teal-600 bg-white"
            >
              <option value="All Departments">All Departments</option>
              {DEPARTMENTS.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* Year Select */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-500">Year:</label>
            <select
              value={selectedYear}
              onChange={(e) => handleFilterYearChange(e.target.value)}
              className="border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 outline-none focus:border-teal-600 bg-white"
            >
              <option value="1">1st Year</option>
              <option value="2">2nd Year</option>
              <option value="3">3rd Year</option>
              <option value="4">4th Year</option>
            </select>
          </div>

          {/* Semester Select dynamically matching Year */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-500">Semester:</label>
            <select
              value={selectedSem}
              onChange={(e) => setSelectedSem(e.target.value)}
              className="border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 outline-none focus:border-teal-600 bg-white"
            >
              {availableSemesters.map(s => (
                <option key={s} value={String(s)}>Semester {s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-xs font-bold text-teal-800 bg-teal-50 px-3 py-1.5 rounded-full border border-teal-200">
          Active Slots: {filteredSlots.length}
        </div>
      </div>

      {/* Timetable Weekly Schedule Grid */}
      <SectionCard title={`Weekly Timetable (${selectedDept} — Year ${selectedYear}, Sem ${selectedSem})`}>
        {filteredSlots.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase">Day</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase">Time Slot</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase">Sec & Room</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase">Subject</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase">Faculty Assigned</th>
                  <th className="py-3 px-4 text-xs font-bold text-slate-600 uppercase text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSlots.map(slot => (
                  <tr key={slot.id} className="border-b border-slate-100 hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <Badge text={slot.day_of_week} />
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono font-bold text-teal-900">
                      <div className="flex items-center gap-1.5">
                        <Clock size={13} className="text-teal-600" />
                        {slot.start_time} - {slot.end_time}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold">
                        <span>Sec {slot.section || "A"}</span>
                        <span className="text-slate-300">•</span>
                        <span>Room {slot.room || "A-101"}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 text-sm">
                      <div className="flex items-center gap-2">
                        <BookOpen size={14} className="text-teal-700" />
                        <span>{slot.subject}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-700">
                      <div className="flex items-center gap-1.5">
                        <User size={13} className="text-slate-400" />
                        <span>{slot.faculty_name || slot.faculty_id}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(slot)}
                          className="w-8 h-8 rounded-lg border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors"
                          title="Edit Slot"
                        >
                          <Edit size={13} />
                        </button>
                        <button
                          onClick={() => handleDeleteSlot(slot.id, slot.subject)}
                          className="w-8 h-8 rounded-lg border border-red-200 flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors"
                          title="Delete Slot"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center">
            <EmptyState
              title="No Timetable Slots Created Yet"
              description={`No slots configured for ${selectedDept} Year ${selectedYear} Semester ${selectedSem}. Click "Add Timetable Slot" or "Bulk Upload CSV" to create entries.`}
            />
          </div>
        )}
      </SectionCard>

      {/* Add / Edit Slot Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-5 animate-in fade-in zoom-in duration-150">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Calendar size={18} className="text-teal-700" />
              {editSlot ? "Edit Timetable Slot" : "Add Timetable Slot"}
            </h3>

            {formError && (
              <div className="flex items-center gap-2 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold">
                <AlertCircle size={15} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitSlot} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                  <select
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-semibold outline-none focus:border-teal-600 bg-white"
                  >
                    {DEPARTMENTS.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Year & Semester</label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={form.year_of_study}
                      onChange={(e) => handleFormYearChange(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-semibold outline-none focus:border-teal-600 bg-white"
                    >
                      <option value="1">Yr 1</option>
                      <option value="2">Yr 2</option>
                      <option value="3">Yr 3</option>
                      <option value="4">Yr 4</option>
                    </select>
                    <select
                      value={form.semester}
                      onChange={(e) => setForm({ ...form, semester: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-semibold outline-none focus:border-teal-600 bg-white"
                    >
                      {getSemestersForYear(form.year_of_study).map(s => (
                        <option key={s} value={String(s)}>Sem {s}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Section</label>
                  <select
                    value={form.section}
                    onChange={(e) => setForm({ ...form, section: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-semibold outline-none focus:border-teal-600 bg-white"
                  >
                    <option value="A">Section A</option>
                    <option value="B">Section B</option>
                    <option value="C">Section C</option>
                    <option value="D">Section D</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Room / Lab Number</label>
                  <input
                    type="text"
                    value={form.room}
                    onChange={(e) => setForm({ ...form, room: e.target.value })}
                    placeholder="e.g. A-101, B-201, Lab 1"
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-semibold outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Day of Week</label>
                  <select
                    value={form.day_of_week}
                    onChange={(e) => setForm({ ...form, day_of_week: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-semibold outline-none focus:border-teal-600 bg-white"
                  >
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Start Time</label>
                  <input
                    type="text"
                    value={form.start_time}
                    onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                    placeholder="e.g. 09:00 AM"
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs outline-none focus:border-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">End Time</label>
                  <input
                    type="text"
                    value={form.end_time}
                    onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                    placeholder="e.g. 10:00 AM"
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs outline-none focus:border-teal-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject (Code - Name)</label>
                {modalSubjects.length > 0 ? (
                  <select
                    value={form.subject_code || (form.subject ? form.subject.split(" - ")[0] : "")}
                    onChange={(e) => handleSubjectSelect(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-semibold outline-none focus:border-teal-600 bg-white"
                  >
                    {modalSubjects.map(s => {
                      const code = s.subject_code || s.code || "";
                      const name = s.subject_name || s.name || "";
                      const label = code ? `${code} - ${name}` : name;
                      return (
                        <option key={s.id || code} value={code || label}>
                          {label}
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <div className="text-xs text-amber-700 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                    No subjects found for {form.department} (Semester {form.semester}). You can add subjects in Subject Management.
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Assign Faculty</label>
                {modalFaculty.length > 0 ? (
                  <select
                    value={form.faculty_id}
                    onChange={(e) => handleFacultySelect(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-semibold outline-none focus:border-teal-600 bg-white"
                  >
                    <option value="">-- Select Faculty --</option>
                    {modalFaculty.map(f => (
                      <option key={f.id || f.empId} value={f.id || f.empId}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <select disabled className="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-semibold outline-none bg-slate-100 text-slate-400">
                    <option value="">No faculty found for {form.department}</option>
                  </select>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-5 py-2.5 rounded-xl bg-teal-900 hover:bg-teal-950 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
                >
                  {formLoading ? "Saving..." : editSlot ? "Update Slot" : "Save Slot"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Upload CSV Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 space-y-5 animate-in fade-in zoom-in duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Upload size={18} className="text-emerald-700" />
                Bulk Upload Timetable CSV
              </h3>
              <button
                onClick={() => { setShowBulkModal(false); setBulkReport(null); setBulkFile(null); }}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            {/* Step 1 & Step 2 Guides */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Step 1 */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Step 1: Download Template</div>
                <p className="text-xs text-slate-600">Download the pre-formatted CSV template with all required timetable columns.</p>
                <button
                  type="button"
                  onClick={() => adminService.downloadTimetableTemplate()}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold text-xs rounded-lg transition-all shadow-2xs"
                >
                  <Download size={14} className="text-teal-700" /> Download CSV Template
                </button>
              </div>

              {/* Step 2 */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Step 2: Select & Upload</div>
                <p className="text-xs text-slate-600">Choose your filled CSV file to validate conflicts and import slots into MySQL.</p>
                <input
                  type="file"
                  accept=".csv"
                  onChange={(e) => setBulkFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-slate-600 bg-white border border-slate-300 rounded-lg p-1.5"
                />
              </div>
            </div>

            {/* Upload Action Button */}
            {bulkFile && (
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={uploadingBulk}
                  onClick={handleBulkUpload}
                  className="flex items-center gap-1.5 px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow-md transition-all disabled:opacity-50"
                >
                  {uploadingBulk ? "Validating & Uploading..." : "Upload & Validate CSV"}
                </button>
              </div>
            )}

            {/* Upload Summary & Validation Report */}
            {bulkReport && (
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="text-xs text-slate-500 font-semibold">Total Rows</div>
                    <div className="text-lg font-bold text-slate-800">{bulkReport.totalRows}</div>
                  </div>
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                    <div className="text-xs text-emerald-600 font-semibold">Successfully Imported</div>
                    <div className="text-lg font-bold text-emerald-800">{bulkReport.successCount}</div>
                  </div>
                  <div className="p-3 bg-rose-50 rounded-xl border border-rose-200">
                    <div className="text-xs text-rose-600 font-semibold">Failed / Conflicts</div>
                    <div className="text-lg font-bold text-rose-800">{bulkReport.failedCount}</div>
                  </div>
                </div>

                {bulkReport.failedCount > 0 && Array.isArray(bulkReport.failedRows) && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                      <AlertCircle size={14} /> Validation & Conflict Error Details ({bulkReport.failedRows.length}):
                    </div>
                    <div className="max-h-48 overflow-y-auto border border-rose-200 rounded-xl bg-rose-50/50 p-2 text-xs space-y-1.5 font-mono">
                      {bulkReport.failedRows.map((err, idx) => (
                        <div key={idx} className="p-2 bg-white rounded-lg border border-rose-200 text-rose-900 shadow-2xs">
                          <span className="font-bold text-rose-700">Row {err.rowNumber}: </span>
                          <span className="font-semibold text-slate-800">[{err.subject || 'N/A'}] </span>
                          <span>— {err.reason}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
