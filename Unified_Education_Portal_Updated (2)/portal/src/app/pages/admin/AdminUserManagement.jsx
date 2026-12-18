import { useState, useEffect, useMemo, useRef } from "react";
import {
  Users,
  Plus,
  Edit,
  Trash2,
  GraduationCap,
  UserCheck,
  Shield,
  Search,
  Filter,
  Upload,
  Download,
  AlertCircle,
  CheckCircle2,
  XCircle,
  FileSpreadsheet
} from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";
import { NavyBtn } from "../../components/common/NavyBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { adminService } from "../../../api/adminService.js";

export function AdminUserManagement({ navigate, openForm, onDelete, users: propUsers, onRefresh }) {
  const [internalUsers, setInternalUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [deptFilter, setDeptFilter] = useState("All Departments");
  const [statusFilter, setStatusFilter] = useState("All Status");

  // Bulk Upload Modal State
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkError, setBulkError] = useState("");
  const [bulkResult, setBulkResult] = useState(null);
  const fileInputRef = useRef(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getUsers();
      if (Array.isArray(data)) {
        setInternalUsers(data);
      } else {
        setInternalUsers([]);
      }
    } catch (err) {
      console.error("Users fetch error:", err);
      setError("Unable to load user accounts from MySQL.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (propUsers && Array.isArray(propUsers)) {
      setInternalUsers(propUsers);
    }
  }, [propUsers]);

  const activeUsers = internalUsers;

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete user account ${name}? This cannot be undone.`)) {
      try {
        await adminService.deleteUser(id);
        await fetchUsers();
        if (onRefresh) onRefresh();
      } catch (err) {
        alert("Failed to delete user account: " + (err.response?.data?.error || err.message));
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
        return;
      }
      setSelectedFile(file);
      setBulkError("");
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
      await fetchUsers();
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
    setBulkError("");
    setBulkResult(null);
  };

  const departments = useMemo(() => Array.from(new Set(activeUsers.map((u) => u.department || u.dept))).filter(Boolean).sort(), [activeUsers]);
  const roles = useMemo(() => Array.from(new Set(activeUsers.map((u) => u.role))).filter(Boolean).sort(), [activeUsers]);

  const filteredUsers = useMemo(() => {
    return activeUsers.filter((u) => {
      const nameMatch = !search || 
        (u.name && u.name.toLowerCase().includes(search.toLowerCase())) || 
        (u.email && u.email.toLowerCase().includes(search.toLowerCase())) || 
        (u.id && String(u.id).toLowerCase().includes(search.toLowerCase()));
      const roleMatch = roleFilter === "All Roles" || u.role === roleFilter;
      const deptMatch = deptFilter === "All Departments" || (u.department || u.dept) === deptFilter;
      const statusMatch = statusFilter === "All Status" || u.status === statusFilter;
      return nameMatch && roleMatch && deptMatch && statusMatch;
    });
  }, [activeUsers, search, roleFilter, deptFilter, statusFilter]);

  if (loading && activeUsers.length === 0) return <LoadingSpinner message="Loading user accounts from MySQL..." />;
  if (error && activeUsers.length === 0) return <ErrorState message={error} onRetry={fetchUsers} />;

  const studentCount = activeUsers.filter((u) => (u.role || "").toLowerCase() === "student").length;
  const facultyCount = activeUsers.filter((u) => (u.role || "").toLowerCase() === "faculty").length;
  const adminCount = activeUsers.filter((u) => (u.role || "").toLowerCase() === "admin").length;
  const totalCount = activeUsers.length;

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="User Management"
        breadcrumb={[{ label: "Admin Portal" }, { label: "User Management" }]}
        navigate={navigate}
        action={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowBulkModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-teal-600 text-teal-800 bg-teal-50 hover:bg-teal-100 font-bold text-sm transition-all shadow-sm"
            >
              <Upload size={16} /> Bulk Upload CSV
            </button>
            <NavyBtn label="Add User" icon={Plus} onClick={() => openForm("user", "add", null)} />
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Users" value={String(totalCount)} sub="All Roles" icon={Users} />
        <StatCard label="Students" value={String(studentCount)} sub="Active" icon={GraduationCap} />
        <StatCard label="Faculty" value={String(facultyCount)} sub="Active" icon={UserCheck} />
        <StatCard label="Admins" value={String(adminCount)} sub="System" icon={Shield} />
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm mb-5 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name, email or ID…"
            className="w-full border border-slate-300 rounded-xl pl-9 pr-4 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={15} className="text-slate-400" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-600 bg-white"
          >
            <option>All Roles</option>
            {roles.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-600 bg-white"
          >
            <option>All Departments</option>
            {departments.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-600 bg-white"
          >
            <option>All Status</option>
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        <div className="lg:col-span-3">
          <SectionCard title={`User Accounts (${filteredUsers.length})`}>
            <table className="w-full">
              <Th cols={["ID", "Name", "Email", "Role", "Department", "Status", "Actions"]} />
              <tbody>
                {filteredUsers && filteredUsers.length > 0 ? (
                  filteredUsers.map((u) => (
                    <tr key={u.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 text-xs font-mono text-slate-500">{u.id}</td>
                      <td className="py-3 px-4 text-sm font-semibold text-slate-900">{u.name}</td>
                      <td className="py-3 px-4 text-sm text-slate-500">{u.email}</td>
                      <td className="py-3 px-4"><Badge text={u.role} /></td>
                      <td className="py-3 px-4 text-sm text-slate-600">{u.department || u.dept || "—"}</td>
                      <td className="py-3 px-4"><Badge text={u.status || "Active"} /></td>
                      <td className="py-3 px-4">
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => openForm("user", "edit", u)}
                            className="w-7 h-7 rounded-lg border border-slate-300 hover:bg-slate-50 flex items-center justify-center text-slate-600"
                            title="Edit User"
                          >
                            <Edit size={12} />
                          </button>
                          <button
                            onClick={() => handleDelete(u.id, u.name)}
                            className="w-7 h-7 rounded-lg border border-red-200 hover:bg-red-50 flex items-center justify-center text-red-500"
                            title="Delete User"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center">
                      <EmptyState title="No Users Found" description="Try adjusting your search or filter selection, or add a new user account." />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </SectionCard>
        </div>

        <SectionCard title="Roles & Access">
          <div className="p-4 space-y-3">
            {[
              { role: "Admin", access: "Full System Access", count: adminCount, color: "bg-indigo-50 border-indigo-200" },
              { role: "Faculty", access: "Faculty Portal Access", count: facultyCount, color: "bg-violet-50 border-violet-200" },
              { role: "Student", access: "Student Portal Access", count: studentCount, color: "bg-sky-50 border-sky-200" }
            ].map((r) => (
              <div key={r.role} className={`p-3 rounded-xl border ${r.color}`}>
                <div className="flex justify-between items-start">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{r.role}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{r.access}</div>
                  </div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white text-slate-700 shadow-sm">
                    {r.count} users
                  </span>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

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
                Download the official CSV template and fill in student details before uploading.
              </p>
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-teal-800 text-xs font-bold hover:bg-slate-100 transition-colors shadow-sm"
              >
                <Download size={14} /> Download Template (student_upload_template.csv)
              </button>
            </div>

            {/* Step 2: Upload File */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">Step 2: Choose & Upload CSV File</div>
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
            </div>

            {bulkError && (
              <div className="flex items-center gap-2 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold">
                <AlertCircle size={16} className="flex-shrink-0" />
                <span>{bulkError}</span>
              </div>
            )}

            {bulkLoading && (
              <div className="py-6 text-center space-y-2">
                <LoadingSpinner message="Creating accounts and sending emails..." />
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
                      <span>❌ {bulkResult.failedCount} rows failed:</span>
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
                <Upload size={14} /> Upload & Create Accounts
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
