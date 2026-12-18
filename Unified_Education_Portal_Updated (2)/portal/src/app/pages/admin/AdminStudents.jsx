import { useMemo, useState, useEffect, useRef } from "react";
import {
  Search,
  CheckCircle,
  Eye,
  Plus,
  Edit,
  Trash2,
  Award,
  GraduationCap,
  Upload,
  Download,
  AlertCircle,
  CheckCircle2,
  XCircle,
  FileSpreadsheet
} from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";
import { ExportBtn } from "../../components/common/ExportBtn.jsx";
import { NavyBtn } from "../../components/common/NavyBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { adminService } from "../../../api/adminService.js";

export function AdminStudents({ navigate, openForm, onDelete, students: studentsProp, onRefresh }) {
  const [students, setStudents] = useState(studentsProp || []);
  const [loading, setLoading] = useState(!studentsProp || studentsProp.length === 0);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("All Departments");
  const [year, setYear] = useState("All Years");

  // Bulk Upload Modal State
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewRows, setPreviewRows] = useState([]);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkError, setBulkError] = useState("");
  const [bulkResult, setBulkResult] = useState(null);
  const fileInputRef = useRef(null);

  const fetchStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getStudents();
      if (Array.isArray(data)) {
        setStudents(data);
      } else {
        setStudents([]);
      }
    } catch (err) {
      console.error("Student fetch error:", err);
      setError("Unable to load student records from MySQL. Please check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (studentsProp && Array.isArray(studentsProp) && studentsProp.length > 0) {
      setStudents(studentsProp);
    }
  }, [studentsProp]);

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete student ${name}? This cannot be undone.`)) {
      try {
        await adminService.deleteStudent(id);
        await fetchStudents();
        if (onRefresh) onRefresh();
      } catch (err) {
        alert("Failed to delete student: " + (err.response?.data?.error || err.message));
      }
    }
  };

  // Bulk Upload Handlers
  const handleDownloadTemplate = async () => {
    try {
      await adminService.downloadStudentTemplate();
    } catch (err) {
      alert("Failed to download template: " + (err.response?.data?.error || err.message));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.name.endsWith(".csv")) {
        setBulkError("Only CSV files are accepted");
        setSelectedFile(null);
        setPreviewRows([]);
        return;
      }
      setSelectedFile(file);
      setBulkError("");

      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = evt.target.result || "";
        const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        if (lines.length > 0) {
          const hasHeader = lines[0].toLowerCase().includes("name") || lines[0].toLowerCase().includes("email");
          const dataLines = hasHeader ? lines.slice(1) : lines;
          setPreviewRows(dataLines);
        } else {
          setPreviewRows([]);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleBulkUploadSubmit = async () => {
    if (!selectedFile) {
      setBulkError("Please choose a .csv file to upload");
      return;
    }

    setBulkLoading(true);
    setBulkError("");
    setBulkResult(null);

    try {
      const result = await adminService.bulkUploadStudents(selectedFile);
      setBulkResult(result);
      await fetchStudents();
      if (onRefresh) onRefresh();
    } catch (err) {
      setBulkError(err.response?.data?.error || err.message || "Failed to process bulk student upload");
    } finally {
      setBulkLoading(false);
    }
  };

  const closeBulkModal = () => {
    setShowBulkModal(false);
    setSelectedFile(null);
    setPreviewRows([]);
    setBulkError("");
    setBulkResult(null);
  };

  const departments = useMemo(() => Array.from(new Set(students.map((s) => s.department || s.dept))).filter(Boolean).sort(), [students]);
  const years = useMemo(() => Array.from(new Set(students.map((s) => s.year))).filter(Boolean).sort(), [students]);

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const nameMatch = !search || 
        (s.name && s.name.toLowerCase().includes(search.toLowerCase())) || 
        (s.rollNo && String(s.rollNo).toLowerCase().includes(search.toLowerCase())) ||
        (s.email && s.email.toLowerCase().includes(search.toLowerCase())) ||
        (s.id && String(s.id).toLowerCase().includes(search.toLowerCase()));
      const deptMatch = dept === "All Departments" || s.department === dept || s.dept === dept;
      const yearMatch = year === "All Years" || s.year === year || String(s.year_of_study) === String(year);
      return nameMatch && deptMatch && yearMatch;
    });
  }, [students, search, dept, year]);

  if (loading && students.length === 0) return <LoadingSpinner message="Loading live student records from MySQL..." />;
  if (error && students.length === 0) return <ErrorState message={error} onRetry={fetchStudents} />;

  const activeCount = students.filter(s => (s.status || "").toLowerCase() === "active").length;
  const inactiveCount = students.filter(s => (s.status || "").toLowerCase() === "inactive").length;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="Students Management"
        breadcrumb={[{ label: "Admin Portal" }, { label: "Students" }]}
        navigate={navigate}
        action={
          <div className="flex gap-3">
            <button
              onClick={() => setShowBulkModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-teal-600 text-teal-800 bg-teal-50 hover:bg-teal-100 font-bold text-sm transition-all shadow-sm"
            >
              <Upload size={16} /> Bulk Upload CSV
            </button>
            <ExportBtn navigate={navigate} />
            <NavyBtn label="Add Student" icon={Plus} onClick={() => openForm("student", "add", null)} />
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <StatCard label="Total Students" value={String(students.length)} sub="All Programs" icon={GraduationCap} />
        <StatCard label="Active Students" value={String(activeCount)} sub="Enrolled" icon={CheckCircle} />
        <StatCard label="Total Institution Students" value={String(students.length)} sub="Total Available" icon={GraduationCap} />
        <StatCard label="Inactive" value={String(inactiveCount)} sub="Status" icon={Award} />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm mb-4 p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search students by name, email or roll no…"
            className="w-full border border-slate-300 rounded-xl pl-9 pr-4 py-2 text-sm outline-none focus:border-teal-600"
          />
        </div>
        <select value={dept} onChange={(e) => setDept(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-600">
          <option>All Departments</option>
          {departments.map((d) => <option key={d}>{d}</option>)}
        </select>
        <select value={year} onChange={(e) => setYear(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-600">
          <option>All Years</option>
          {years.map((y) => <option key={y}>{y}</option>)}
        </select>
      </div>

      <SectionCard title={`Student Records (${filtered.length})`}>
        <table className="w-full">
          <Th cols={["Roll No", "Name", "Email", "Department", "Year / Semester", "CGPA", "Actions"]} />
          <tbody>
            {filtered && filtered.length > 0 ? (
              filtered.map((s) => {
                const yrVal = parseInt(String(s.year_of_study || s.year || "1").replace(/\D/g, "") || "1");
                const semVal = (yrVal - 1) * 2 + 1;
                const yearSemLabel = `${yrVal}${yrVal === 1 ? 'st' : yrVal === 2 ? 'nd' : yrVal === 3 ? 'rd' : 'th'} Year / Sem ${semVal}`;
                const isActive = (s.status || "Active").toLowerCase() === "active";

                return (
                  <tr key={s.id || s.rollNo} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 text-xs font-mono font-bold text-slate-700">{s.rollNo || s.id}</td>
                    <td className="py-3.5 px-4 text-sm font-semibold text-slate-900">{s.name}</td>
                    <td className="py-3.5 px-4 text-sm text-slate-500">{s.email}</td>
                    <td className="py-3.5 px-4 text-sm font-medium text-slate-700">{s.department || s.dept}</td>
                    <td className="py-3.5 px-4 text-sm font-semibold text-teal-800">{yearSemLabel}</td>
                    <td className="py-3.5 px-4 text-sm font-bold text-slate-900">{s.cgpa || s.gpa || "—"}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => navigate("student-details", s)} className="w-7 h-7 rounded-lg border border-slate-300 hover:bg-slate-50 flex items-center justify-center text-slate-600 transition-colors" title="View Details">
                          <Eye size={12} />
                        </button>
                        <button onClick={() => openForm("student", "edit", s)} className="w-7 h-7 rounded-lg border border-slate-300 hover:bg-slate-50 flex items-center justify-center text-slate-600 transition-colors" title="Edit Student">
                          <Edit size={12} />
                        </button>
                        <button
                          onClick={() => handleDelete(s.id || s.rollNo, s.name)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all border ${
                            isActive
                              ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                              : "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                          }`}
                          title={isActive ? "Deactivate Student" : "Activate Student"}
                        >
                          {isActive ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="py-8 text-center text-xs text-slate-400">
                  <EmptyState title="No Students Found" description="Try clearing your search query or changing filters, or add a new student record." />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </SectionCard>

      {/* Bulk Upload CSV Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 space-y-5 animate-in fade-in zoom-in duration-150 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet size={20} className="text-teal-700" />
              Bulk Upload Students
            </h3>

            {/* Step 1: Download Template */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">Step 1: Get CSV Template</div>
              <p className="text-xs text-slate-500">
                Download official template with columns: <code>name, email, rollNumber, department, yearOfStudy, gender, phone</code>
              </p>
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-teal-800 text-xs font-bold hover:bg-slate-100 transition-colors shadow-sm"
              >
                <Download size={14} /> Download Template (student_upload_template.csv)
              </button>
            </div>

            {/* Step 2: Upload File & Preview */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">Step 2: Choose & Preview CSV File</div>
              <p className="text-xs text-slate-500">
                Select your filled .csv file (Max 200 students per file).
              </p>

              <input
                type="file"
                ref={fileInputRef}
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold rounded-lg transition-colors"
                >
                  Choose CSV File
                </button>
                <span className="text-xs font-mono text-slate-600 truncate max-w-[250px]">
                  {selectedFile ? selectedFile.name : "No file chosen"}
                </span>
              </div>

              {previewRows.length > 0 && (
                <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl text-xs font-bold text-teal-900 flex items-center justify-between">
                  <span>📄 {previewRows.length} students ready to import</span>
                  <span className="text-[10px] text-teal-700 font-semibold uppercase">Preview Ready</span>
                </div>
              )}
            </div>

            {bulkError && (
              <div className="flex items-center gap-2 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold">
                <AlertCircle size={16} className="flex-shrink-0" />
                <span>{bulkError}</span>
              </div>
            )}

            {bulkLoading && (
              <div className="py-6 text-center space-y-2">
                <LoadingSpinner message="Importing student accounts and hashing passwords..." />
              </div>
            )}

            {/* Bulk Upload Result Output */}
            {bulkResult && (
              <div className="space-y-3">
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 size={16} />
                  <span>✅ {bulkResult.successCount} student accounts created successfully</span>
                </div>

                {bulkResult.failedCount > 0 && (
                  <div className="space-y-2">
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-800 flex items-center gap-2">
                      <XCircle size={16} />
                      <span>❌ {bulkResult.failedCount} rows skipped due to errors:</span>
                    </div>

                    <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-xs">
                        <thead className="bg-slate-100 text-slate-600 font-bold sticky top-0">
                          <tr>
                            <th className="p-2 text-left">Row</th>
                            <th className="p-2 text-left">Email / Roll No</th>
                            <th className="p-2 text-left">Reason</th>
                          </tr>
                        </thead>
                        <tbody>
                          {bulkResult.failedRows.map((fr, idx) => (
                            <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50">
                              <td className="p-2 font-mono font-bold text-slate-700">{fr.rowNumber}</td>
                              <td className="p-2 text-slate-800 font-mono">{fr.email || fr.rollNumber || "—"}</td>
                              <td className="p-2 text-rose-600 font-medium">{fr.reason}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={closeBulkModal}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleBulkUploadSubmit}
                disabled={bulkLoading || !selectedFile}
                className="px-5 py-2.5 rounded-xl bg-teal-900 hover:bg-teal-950 text-white text-xs font-bold transition-all shadow-md disabled:opacity-50 flex items-center gap-1.5"
              >
                <Upload size={14} /> Import Students
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

