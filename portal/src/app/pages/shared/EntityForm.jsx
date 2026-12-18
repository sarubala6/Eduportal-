import { useState, useEffect } from "react";
import { ArrowLeft, AlertCircle, FileText } from "lucide-react";
import { ENTITY_FORM_CONFIG } from "../../data/formConfig.js";
import { NAVY } from "../../data/themeConfig.js";
import { adminService } from "../../../api/adminService.js";

export function EntityForm({ context, entityType: entityTypeProp, mode: modeProp, data: dataProp, goBack, onSave }) {
  const entityType = entityTypeProp || context?.type || "student";
  const mode = modeProp || context?.mode || "add";
  const data = dataProp || context?.data || null;

  const cfg = ENTITY_FORM_CONFIG[entityType] ?? ENTITY_FORM_CONFIG.student;
  
  const [form, setForm] = useState(() => {
    if (data) return { ...data };
    const initial = {};
    cfg.fields.forEach(([k]) => {
      initial[k] = "";
    });
    return initial;
  });

  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [prevMarksState, setPrevMarksState] = useState({});
  const [subjectsList, setSubjectsList] = useState([]);
  const [availableDepts, setAvailableDepts] = useState([]);
  const [deptsLoading, setDeptsLoading] = useState(true);

  useEffect(() => {
    adminService.getSubjects()
      .then(res => {
        if (Array.isArray(res)) setSubjectsList(res);
      })
      .catch(err => console.error("Error fetching subjects in EntityForm:", err));

    adminService.getDepartments()
      .then(res => {
        if (Array.isArray(res)) setAvailableDepts(res);
      })
      .catch(err => console.error("Error fetching departments in EntityForm:", err))
      .finally(() => setDeptsLoading(false));
  }, []);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setFormError("");
  };

  const handlePrevMarkChange = (sem, code, field, val) => {
    const key = `${sem}_${code}_${field}`;
    setPrevMarksState(prev => ({ ...prev, [key]: val }));
  };

  const isSeniorStudent = entityType === "student" && mode === "add" && ["2nd Year", "3rd Year", "4th Year"].includes(form.year);
  const prevSemsCount = form.year === "2nd Year" ? 2 : form.year === "3rd Year" ? 4 : form.year === "4th Year" ? 6 : 0;

  const getSubjectsForSem = (semNumber) => {
    return subjectsList.filter(s => String(s.semester) === String(semNumber));
  };

  const handleSubmit = async () => {
    const mainTitle = (form.name || form.company || form.title || form.code || "").trim();
    if (!mainTitle) {
      setFormError(`Please fill in the required Name / Code field for ${cfg.title}.`);
      return;
    }
    if (entityType === "student") {
      if (!form.name || !form.name.trim()) {
        setFormError("Full Name is required for Student.");
        return;
      }
      if (!form.rollNo || !form.rollNo.trim()) {
        setFormError("Roll Number is required for Student.");
        return;
      }
      if (!form.email || !form.email.trim() || !form.email.includes("@")) {
        setFormError("Valid Email address is required for Student.");
        return;
      }
      if (!form.dept || !form.dept.trim()) {
        setFormError("Please select a Department for Student.");
        return;
      }
      if (!form.year || !form.year.trim()) {
        setFormError("Please select Year of Study for Student.");
        return;
      }
    }

    if (entityType === "scholarship") {
      if (!form.name || !form.name.trim()) { setFormError("Scholarship Name is required."); return; }
      if (!form.provider || !form.provider.trim()) { setFormError("Provider is required."); return; }
      if (!form.amount) { setFormError("Amount is required."); return; }
      if (!form.deadline) { setFormError("Deadline is required."); return; }
    }

    if (entityType === "placement") {
      if (!form.company || !form.company.trim()) { setFormError("Company Name is required."); return; }
      if (!form.role || !form.role.trim()) { setFormError("Job Role / Position is required."); return; }
      if (!form.package_amt) { setFormError("Package (LPA) is required."); return; }
      if (!form.location || !form.location.trim()) { setFormError("Job Location is required."); return; }
      if (!form.date) { setFormError("Drive Date is required."); return; }
      if (!form.deadline) { setFormError("Registration Deadline is required."); return; }
      const selectedDepts = Array.isArray(form.eligible_departments) ? form.eligible_departments : [];
      if (selectedDepts.length === 0 && !form.eligible_departments) {
        setFormError("Please select at least one Eligible Department for Placement Drive.");
        return;
      }
    }

    if (entityType === "faculty") {
      if (!form.empId || !form.empId.trim()) {
        setFormError("Employee ID is required for Faculty.");
        return;
      }
      if (!form.email || !form.email.trim()) {
        setFormError("Email is required for Faculty.");
        return;
      }
      if (!form.dept || !form.dept.trim()) {
        setFormError("Please select a Department for Faculty.");
        return;
      }
      if (!form.designation || !form.designation.trim()) {
        setFormError("Designation is required for Faculty.");
        return;
      }
      if (!form.phone || form.phone.length !== 10) {
        setFormError("Phone number must be exactly 10 digits.");
        return;
      }
    }

    const hasDeptCheckboxes = cfg.fields.some(([, , fieldType]) => fieldType === "dept_checkboxes");
    if (hasDeptCheckboxes && (entityType === "subject" || entityType === "course")) {
      const selectedDepts = Array.isArray(form.departments) ? form.departments : [];
      if (selectedDepts.length === 0) {
        setFormError("Please select at least one department for this subject.");
        return;
      }
    }

    setLoading(true);
    setFormError("");

    let record = mode === "add"
      ? { ...form, id: form.rollNo || form.id || form.code || `${cfg.idPrefix}${Math.floor(1000 + Math.random() * 9000)}` }
      : { ...form, id: data?.id ?? form.rollNo ?? form.id ?? form.code };

    if (entityType === "student") {
      const yrNum = parseInt(String(form.year || "1").replace(/\D/g, "") || "1");
      const computedSem = (yrNum - 1) * 2 + 1;
      record = {
        gpa: form.gpa || "0.00",
        attendance: form.attendance || "0%",
        status: form.status || "Active",
        rollNo: form.rollNo || record.id,
        current_semester: computedSem,
        currentSemester: computedSem,
        ...record
      };

      if (isSeniorStudent && prevSemsCount > 0) {
        const previousMarksArray = [];
        for (let sem = 1; sem <= prevSemsCount; sem++) {
          const courses = getSubjectsForSem(sem);
          for (const c of courses) {
            const intVal = prevMarksState[`${sem}_${c.code}_internal`];
            const extVal = prevMarksState[`${sem}_${c.code}_external`];
            if (intVal !== undefined || extVal !== undefined) {
              const internal = intVal !== "" && intVal !== undefined ? parseFloat(intVal) : null;
              const external = extVal !== "" && extVal !== undefined ? parseFloat(extVal) : null;
              let total = null;
              if (internal !== null || external !== null) {
                total = (internal || 0) + (external || 0);
              }
              previousMarksArray.push({
                semester: sem,
                courseCode: c.code,
                courseName: c.name,
                subject: c.name,
                internal,
                external,
                total
              });
            }
          }
        }
        record.previousMarks = previousMarksArray;
      }
    }

    try {
      await onSave(record);
    } catch (err) {
      setFormError("Failed to save record into MySQL: " + (err.response?.data?.error || err.message));
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto" style={{ fontFamily: "Inter, sans-serif" }}>
      <button onClick={goBack} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors">
        <ArrowLeft size={14} /> Back
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <h2 className="text-xl font-bold text-slate-900 mb-1" style={{ fontFamily: "Lexend, sans-serif" }}>
          {mode === "add" ? `Add ${cfg.title}` : `Edit ${cfg.title}`}
        </h2>
        <p className="text-slate-500 text-sm mb-6">
          {mode === "add" ? `Create a new ${cfg.title.toLowerCase()} record in MySQL.` : `Update details for this ${cfg.title.toLowerCase()} in MySQL.`}
        </p>

        <div className="grid grid-cols-2 gap-5 mb-7">
          {cfg.fields.map(([k, l, fieldType, options]) => {
            const isFullWidth = fieldType === "textarea" || fieldType === "dept_checkboxes";
            const val = form[k] ?? "";
            const isReadOnlyEdit = mode === "edit" && entityType === "student" && (k === "rollNo" || k === "email");

            return (
              <div key={k} className={isFullWidth ? "col-span-2" : "col-span-1"}>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">{l}</label>
                
                {k === "year" && entityType === "student" ? (
                  <>
                    <select
                      value={val}
                      onChange={(e) => set("year", e.target.value)}
                      className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all bg-white font-semibold"
                    >
                      <option value="">Select Year of Study...</option>
                      {["1", "2", "3", "4"].map((opt) => (
                        <option key={opt} value={opt}>Year {opt}</option>
                      ))}
                    </select>
                    <div className="mt-3">
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Current Semester (Auto-calculated)</label>
                      <input
                        type="text"
                        readOnly
                        value={val ? `Semester ${(parseInt(String(val).replace(/\D/g, "") || "1") - 1) * 2 + 1}` : "Select Year..."}
                        className="w-full border border-slate-200 bg-slate-100 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-not-allowed"
                      />
                    </div>
                  </>
                ) : fieldType === "textarea" ? (
                  <textarea
                    rows={3}
                    value={val}
                    onChange={(e) => set(k, e.target.value)}
                    placeholder={`Enter ${l.toLowerCase()}...`}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all"
                  />
                ) : fieldType === "dept_select_with_all" ? (
                  <select
                    value={val}
                    onChange={(e) => set(k, e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all bg-white font-semibold"
                  >
                    <option value="All Departments">All Departments</option>
                    {deptsLoading ? (
                      <option disabled value="">Loading departments from database...</option>
                    ) : (
                      availableDepts.map((d) => (
                        <option key={d.id || d.code} value={d.name || d.code}>
                          {d.name}
                        </option>
                      ))
                    )}
                  </select>
                ) : fieldType === "dept_select" ? (
                  <select
                    value={val}
                    onChange={(e) => set(k, e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all bg-white font-semibold"
                  >
                    <option value="">Select Department...</option>
                    {deptsLoading ? (
                      <option disabled value="">Loading departments from database...</option>
                    ) : availableDepts.length === 0 ? (
                      <option disabled value="">No departments added yet</option>
                    ) : (
                      availableDepts.map((d) => (
                        <option key={d.id || d.code} value={d.name || d.code}>
                          {d.name}
                        </option>
                      ))
                    )}
                  </select>
                ) : fieldType === "phone" ? (
                  <input
                    type="tel"
                    maxLength={10}
                    value={val}
                    onChange={(e) => {
                      const cleanDigits = e.target.value.replace(/\D/g, "").slice(0, 10);
                      set(k, cleanDigits);
                    }}
                    placeholder="Enter 10-digit phone number..."
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all font-mono"
                  />
                ) : fieldType === "select" ? (
                  <select
                    value={val}
                    onChange={(e) => set(k, e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all bg-white"
                  >
                    <option value="">Select {l}...</option>
                    {(options || []).map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : fieldType === "dept_checkboxes" ? (
                  <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-2.5">
                    <p className="text-xs text-slate-500 mb-2">Select eligible departments:</p>
                    {deptsLoading ? (
                      <p className="text-xs text-slate-400 italic">Loading departments from database...</p>
                    ) : (
                      <>
                        <label key="ALL" className="flex items-center gap-2.5 text-xs font-bold text-teal-800 cursor-pointer select-none pb-2 border-b border-slate-200">
                          <input
                            type="checkbox"
                            checked={Array.isArray(form[k]) ? form[k].includes("ALL") || form[k].includes("All Departments") : form[k] === "ALL" || form[k] === "All Departments"}
                            onChange={(e) => {
                              if (e.target.checked) set(k, ["ALL"]);
                              else set(k, []);
                            }}
                            className="w-4 h-4 rounded border-slate-300 text-teal-800 focus:ring-teal-500 cursor-pointer"
                          />
                          <span>All Departments</span>
                        </label>
                        {availableDepts.map((d) => {
                          const deptCode = d.code || d.name;
                          const deptName = d.name;
                          const selectedDepts = Array.isArray(form[k]) ? form[k] : (form[k] ? String(form[k]).split(",") : []);
                          const isChecked = selectedDepts.includes(deptCode) || selectedDepts.includes(deptName) || selectedDepts.includes("ALL");
                          return (
                            <label key={d.id || deptCode} className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer hover:text-slate-900 select-none">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  const filtered = selectedDepts.filter(c => c !== "ALL" && c !== "All Departments");
                                  const next = e.target.checked
                                    ? [...filtered, deptName]
                                    : filtered.filter(c => c !== deptCode && c !== deptName);
                                  set(k, next);
                                }}
                                className="w-4 h-4 rounded border-slate-300 text-teal-800 focus:ring-teal-500 cursor-pointer"
                              />
                              <span>{deptName}</span>
                            </label>
                          );
                        })}
                      </>
                    )}
                  </div>
                ) : (
                  <input
                    type={fieldType === "number" ? "number" : fieldType === "date" ? "date" : "text"}
                    step={fieldType === "number" ? "0.01" : undefined}
                    readOnly={isReadOnlyEdit}
                    value={val}
                    onChange={(e) => set(k, e.target.value)}
                    placeholder={`Enter ${l.toLowerCase()}...`}
                    className={`w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all ${isReadOnlyEdit ? "bg-slate-100 text-slate-500 cursor-not-allowed" : ""}`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Previous Semester Marks Entry for 2nd/3rd/4th Year Students */}
        {isSeniorStudent && prevSemsCount > 0 && (
          <div className="mb-7 p-5 bg-teal-50/50 rounded-2xl border border-teal-200">
            <div className="flex items-center gap-2 mb-3">
              <FileText size={18} className="text-teal-700" />
              <h3 className="text-base font-bold text-slate-900">
                Previous Semester Marks Entry ({form.year} — Semesters 1 to {prevSemsCount})
              </h3>
            </div>
            <p className="text-xs text-slate-600 mb-4">
              Enter Internal (/50) and External (/50) marks for previous completed semesters to build full academic history.
            </p>

            {Array.from({ length: prevSemsCount }, (_, idx) => idx + 1).map((sem) => {
              const courses = getSubjectsForSem(sem);
              return (
                <div key={sem} className="mb-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <h4 className="text-xs font-bold text-teal-800 uppercase tracking-wider mb-3">
                    Semester {sem} (S{sem})
                  </h4>
                  {courses && courses.length > 0 ? (
                    <div className="space-y-3">
                      {courses.map((c) => (
                        <div key={c.code || c.id} className="flex items-center justify-between gap-4 text-xs">
                          <span className="font-semibold text-slate-800 flex-1">
                            {c.code || c.id} — {c.name}
                          </span>
                          <div className="flex items-center gap-2">
                            <label className="text-slate-500">Internal (/50):</label>
                            <input
                              type="number"
                              min={0}
                              max={50}
                              placeholder="0-50"
                              value={prevMarksState[`${sem}_${c.code}_internal`] || ""}
                              onChange={(e) => handlePrevMarkChange(sem, c.code, "internal", e.target.value)}
                              className="w-20 border border-slate-300 rounded-lg px-2 py-1 text-center font-mono font-semibold"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <label className="text-slate-500">External (/50):</label>
                            <input
                              type="number"
                              min={0}
                              max={50}
                              placeholder="0-50"
                              value={prevMarksState[`${sem}_${c.code}_external`] || ""}
                              onChange={(e) => handlePrevMarkChange(sem, c.code, "external", e.target.value)}
                              className="w-20 border border-slate-300 rounded-lg px-2 py-1 text-center font-mono font-semibold"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-slate-400 italic">
                      No subjects added for Semester {sem} in MySQL yet. Admin can add subjects in Subject Management.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {formError && (
          <div className="mb-4 flex items-center gap-2 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
            <AlertCircle size={15} className="text-rose-500 flex-shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 py-3.5 rounded-xl text-white font-bold text-sm hover:opacity-90 transition-opacity shadow-md flex items-center justify-center gap-2"
            style={{ background: NAVY }}
          >
            {loading ? "Saving to MySQL..." : mode === "add" ? `Add ${cfg.title}` : "Save Changes"}
          </button>
          <button onClick={goBack} className="px-6 py-3.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
