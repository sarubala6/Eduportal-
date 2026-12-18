import { useState, useEffect } from "react";
import {
  Edit,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  User,
  Phone,
  Calendar,
  MapPin,
  Globe,
  BookOpen,
  GraduationCap
} from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";
import { NAVY } from "../../data/themeConfig.js";
import { studentService } from "../../../api/studentService.js";
import api from "../../../api/axiosConfig.js";

export function ProfilePage({ goBack, role, showToast }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [validationError, setValidationError] = useState("");
  const [profileData, setProfileData] = useState(null);
  const [editing, setEditing] = useState(false);

  // Editable fields state
  const [formData, setFormData] = useState({
    phone: "",
    dob: "",
    address: "",
    nationality: "Indian"
  });

  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const userRole = (localStorage.getItem("role") || role || "student").toLowerCase();

      if (userRole === "student") {
        const data = await studentService.getProfile();
        setProfileData(data);
        setFormData({
          phone: data.phone || "",
          dob: data.dob || "Mar 12, 2003",
          address: data.address || "",
          nationality: data.nationality || "Indian"
        });
      } else if (userRole === "faculty") {
        const email = localStorage.getItem("userEmail") || "";
        const res = await api.get("/faculty/all");
        const list = Array.isArray(res.data) ? res.data : [];
        const found = list.find(f => (f.email || "").toLowerCase() === email.toLowerCase()) || list[0] || {};
        setProfileData({
          name: found.name || localStorage.getItem("userName") || "Faculty Member",
          email: found.email || email,
          department: found.department || found.dept || "Computer Science",
          designation: found.designation || "Assistant Professor",
          empId: found.empId || found.id || "F001",
          experience: found.experience || "5 Years",
          joined: "August 2020",
          phone: found.phone || "+91 98765 43210",
          address: "Faculty Quarters, Campus"
        });
        setFormData({
          phone: found.phone || "+91 98765 43210",
          dob: "1985-06-15",
          address: "Faculty Quarters, Campus",
          nationality: "Indian"
        });
      } else {
        const email = localStorage.getItem("userEmail") || "";
        const res = await api.get("/auth/users");
        const list = Array.isArray(res.data) ? res.data : [];
        const found = list.find(u => (u.email || "").toLowerCase() === email.toLowerCase()) || {};
        setProfileData({
          name: found.name || localStorage.getItem("userName") || "Admin User",
          email: found.email || email,
          department: found.department || found.dept || "Administration",
          designation: "Administrator",
          empId: found.id || "U003",
          joined: "January 2020",
          phone: "+91 98765 43210",
          address: "Administrative Block, Main Campus"
        });
        setFormData({
          phone: "+91 98765 43210",
          dob: "1980-01-01",
          address: "Administrative Block, Main Campus",
          nationality: "Indian"
        });
      }
    } catch (err) {
      console.error("Failed to load profile from backend:", err);
      setError(err?.response?.data?.message || "Failed to load profile details from server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleStartEdit = () => {
    setValidationError("");
    setEditing(true);
  };

  const handleCancelEdit = () => {
    setValidationError("");
    setFormData({
      phone: profileData?.phone || "",
      dob: profileData?.dob || "Mar 12, 2003",
      address: profileData?.address || "",
      nationality: profileData?.nationality || "Indian"
    });
    setEditing(false);
  };

  const handleSaveEdit = async () => {
    setValidationError("");

    // Frontend validation
    if (!formData.phone.trim()) {
      setValidationError("Phone number is required.");
      return;
    }
    if (formData.phone.replace(/[^0-9]/g, "").length < 10) {
      setValidationError("Please enter a valid 10-digit phone number.");
      return;
    }
    if (!formData.address.trim()) {
      setValidationError("Address is required.");
      return;
    }

    setSaving(true);
    try {
      const userRole = (localStorage.getItem("role") || role || "student").toLowerCase();
      if (userRole === "student") {
        await studentService.updateProfile({
          phone: formData.phone.trim(),
          address: formData.address.trim(),
          dob: formData.dob.trim(),
          nationality: formData.nationality.trim()
        });
      } else {
        await api.put("/student/profile", {
          phone: formData.phone.trim(),
          address: formData.address.trim(),
          dob: formData.dob.trim()
        });
      }

      showToast?.("Profile updated successfully");
      setEditing(false);

      // Reload fresh data from backend
      await fetchProfile();
    } catch (err) {
      console.error("Failed to update profile:", err);
      setValidationError(err?.response?.data?.message || "Unable to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ fontFamily: "Inter, sans-serif" }}>
        <button onClick={goBack} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors">
          <ArrowLeft size={14} /> Back
        </button>
        <LoadingSpinner message="Loading profile..." />
      </div>
    );
  }

  if (error && !profileData) {
    return (
      <div style={{ fontFamily: "Inter, sans-serif" }}>
        <button onClick={goBack} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors">
          <ArrowLeft size={14} /> Back
        </button>
        <ErrorState message={error} onRetry={fetchProfile} />
      </div>
    );
  }

  const isStudent = (role || localStorage.getItem("role") || "student").toLowerCase() === "student";
  const name = profileData?.name || localStorage.getItem("userName") || "Student";
  const email = profileData?.email || localStorage.getItem("userEmail") || "user@edu.in";
  const dept = profileData?.department || profileData?.dept || "Computer Science";

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <button onClick={goBack} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors">
        <ArrowLeft size={14} /> Back
      </button>

      {validationError && (
        <div className="mb-5 bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center gap-3 text-rose-800 text-sm">
          <AlertCircle size={18} className="text-rose-500 flex-shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left Column: Profile Card */}
        <div>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 text-center">
            <div className="w-24 h-24 rounded-full bg-teal-100 flex items-center justify-center mx-auto mb-4 border-2 border-teal-200 shadow-inner">
              <span className="text-4xl font-bold text-teal-950" style={{ fontFamily: "Lexend, sans-serif" }}>
                {name.charAt(0).toUpperCase()}
              </span>
            </div>
            <h3 className="font-bold text-slate-900 text-lg" style={{ fontFamily: "Lexend, sans-serif" }}>
              {name}
            </h3>
            <p className="text-slate-500 text-sm mt-0.5 capitalize">
              {isStudent ? "Student Portal" : role === "faculty" ? "Faculty Portal" : "Admin Portal"}
            </p>
            <div className="mt-2.5">
              <Badge text="Active" />
            </div>

            {!editing ? (
              <button
                onClick={handleStartEdit}
                className="mt-6 w-full py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
              >
                <Edit size={14} /> Edit Profile
              </button>
            ) : (
              <div className="mt-6 flex gap-2">
                <button
                  onClick={handleSaveEdit}
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold hover:opacity-90 transition-opacity shadow-sm flex items-center justify-center gap-1.5"
                  style={{ background: NAVY }}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
                <button
                  onClick={handleCancelEdit}
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Personal & Academic Information */}
        <div className="lg:col-span-2 space-y-5">
          <SectionCard title="Personal Information">
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1">Full Name</div>
                <div className="text-sm text-slate-900 font-semibold">{name}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1">Email Address</div>
                <div className="text-sm text-slate-900 font-semibold">{email}</div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1">Phone Number</div>
                {editing ? (
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-500"
                    placeholder="+91 98765 43210"
                  />
                ) : (
                  <div className="text-sm text-slate-900 font-medium">{profileData?.phone || "—"}</div>
                )}
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1">Date of Birth</div>
                {editing ? (
                  <input
                    type="text"
                    value={formData.dob}
                    onChange={(e) => setFormData(prev => ({ ...prev, dob: e.target.value }))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-500"
                    placeholder="Mar 12, 2003"
                  />
                ) : (
                  <div className="text-sm text-slate-900 font-medium">{profileData?.dob || "—"}</div>
                )}
              </div>

              <div className="md:col-span-2">
                <div className="text-xs font-semibold text-slate-500 mb-1">Residential Address</div>
                {editing ? (
                  <textarea
                    rows={2}
                    value={formData.address}
                    onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-500 resize-none"
                    placeholder="Residential address..."
                  />
                ) : (
                  <div className="text-sm text-slate-900 font-medium">{profileData?.address || "—"}</div>
                )}
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1">Nationality</div>
                {editing ? (
                  <input
                    type="text"
                    value={formData.nationality}
                    onChange={(e) => setFormData(prev => ({ ...prev, nationality: e.target.value }))}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-teal-500"
                    placeholder="Indian"
                  />
                ) : (
                  <div className="text-sm text-slate-900 font-medium">{formData.nationality || "Indian"}</div>
                )}
              </div>
            </div>
          </SectionCard>

          <SectionCard title={isStudent ? "Academic Information" : "Professional Information"}>
            <div className="p-5 grid grid-cols-2 gap-5">
              {(isStudent
                ? [
                    ["Roll Number / Student ID", profileData?.rollNo || profileData?.id || "—"],
                    ["Department", dept],
                    ["Year", profileData?.year || "3rd Year"],
                    ["Semester", profileData?.semester || "Semester 5"],
                    ["CGPA", profileData?.cgpa ? String(profileData.cgpa) : "—"],
                    ["Overall Attendance", profileData?.attendance ? (String(profileData.attendance).includes("%") ? profileData.attendance : `${profileData.attendance}%`) : "—"],
                    ["Faculty Advisor", profileData?.facultyAdvisor || "Dr. Sunita Reddy"],
                    ["Program", profileData?.program || "B.Tech Computer Science"]
                  ]
                : [
                    ["Employee ID", profileData?.empId || "—"],
                    ["Department", dept],
                    ["Designation", profileData?.designation || "Assistant Professor"],
                    ["Experience", profileData?.experience || "5 Years"],
                    ["Specialization", "Computer Science"],
                    ["Joined Date", profileData?.joined || "August 2020"]
                  ]
              ).map(([l, v]) => (
                <div key={l}>
                  <div className="text-xs font-semibold text-slate-500 mb-1">{l}</div>
                  <div className="text-sm text-slate-900 font-medium">{v}</div>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
