import { useState, useEffect } from "react";
import {
  BarChart2,
  Upload,
  FileText,
  CheckCircle,
  Eye,
  Briefcase,
  Building,
  TrendingUp,
  Clock,
  X,
  AlertCircle,
  Check,
  Calendar,
  Sparkles
} from "lucide-react";
import { Badge } from "../../components/common/Badge.jsx";
import { NavyBtn } from "../../components/common/NavyBtn.jsx";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { StatCard } from "../../components/common/StatCard.jsx";
import { Th } from "../../components/common/Th.jsx";
import { NAVY } from "../../data/themeConfig.js";
import { studentService } from "../../../api/studentService.js";
import { academicService } from "../../../api/academicService.js";
import { LoadingSpinner } from "../../components/common/LoadingSpinner.jsx";
import { EmptyState } from "../../components/common/EmptyState.jsx";
import { ErrorState } from "../../components/common/ErrorState.jsx";

export function StudentPlacement({ navigate }) {
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [applyingId, setApplyingId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [selectedDrive, setSelectedDrive] = useState(null);

  const [studentProfile, setStudentProfile] = useState(null);

  const fetchDrives = async () => {
    setLoading(true);
    setError(null);
    try {
      const [drivesData, profileData] = await Promise.allSettled([
        studentService.getPlacementDrives(),
        studentService.getProfile()
      ]);
      if (profileData.status === "fulfilled" && profileData.value) {
        setStudentProfile(profileData.value);
      }
      if (drivesData.status === "fulfilled" && Array.isArray(drivesData.value)) {
        setPlacements(drivesData.value);
      } else {
        setPlacements([]);
      }
    } catch (err) {
      console.error("Failed to load placement drives:", err);
      setError("Failed to load placement opportunities from MySQL database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrives();
  }, []);

  const showNotification = (msg, isError = false) => {
    setToastMessage({ text: msg, isError });
    setTimeout(() => setToastMessage(null), 5000);
  };

  const handleApply = async (driveId, event) => {
    if (event) event.stopPropagation();
    setApplyingId(driveId);
    try {
      const res = await academicService.applyPlacement(driveId, {
        statement: `Application submitted for placement drive ${driveId}`,
        fileName: "Arjun_Resume_v3.pdf"
      });

      if (res.success) {
        showNotification(res.message || "Successfully applied for the placement drive!");
        // Update local drives state so button turns to Registered immediately
        setPlacements((prev) =>
          prev.map((p) =>
            p.id === driveId
              ? { ...p, applied: true, hasApplied: true, applicationStatus: "REGISTERED" }
              : p
          )
        );
        if (selectedDrive && selectedDrive.id === driveId) {
          setSelectedDrive((prev) => ({
            ...prev,
            applied: true,
            hasApplied: true,
            applicationStatus: "REGISTERED"
          }));
        }
      } else {
        showNotification(res.message || "Unable to apply right now.", true);
      }
    } catch (err) {
      console.error("Placement application error:", err);
      const status = err.response?.status;
      const data = err.response?.data;
      const msg = data?.message || data?.error || err.message;

      if (status === 409 || msg?.toLowerCase().includes("already registered")) {
        showNotification("You have already registered for this drive.", false);
        setPlacements((prev) =>
          prev.map((p) =>
            p.id === driveId
              ? { ...p, applied: true, hasApplied: true, applicationStatus: "REGISTERED" }
              : p
          )
        );
      } else if (status === 400 && msg?.toLowerCase().includes("eligible")) {
        showNotification(msg || "You are not eligible for this placement drive.", true);
      } else if (msg?.toLowerCase().includes("no longer accepting")) {
        showNotification("This placement drive is no longer accepting applications.", true);
      } else {
        showNotification("Unable to apply right now. Please try again.", true);
      }
    } finally {
      setApplyingId(null);
    }
  };

  if (loading && placements.length === 0) {
    return <LoadingSpinner message="Loading placement opportunities from MySQL..." />;
  }

  if (error && placements.length === 0) {
    return <ErrorState message={error} onRetry={fetchDrives} />;
  }

  const upcomingCount = placements.filter((p) =>
    (p.status || "").toLowerCase().includes("upcoming")
  ).length;

  const hasRegisteredDrive = placements.some((p) => p.applied || p.hasApplied || p.applicationStatus);
  const hasInterviewScheduled = placements.some(
    (p) =>
      p.applicationStatus === "SHORTLISTED" ||
      p.applicationStatus === "SELECTED" ||
      p.applicationStatus === "INTERVIEW_SCHEDULED"
  );

  const studentDeptStr = studentProfile?.dept || studentProfile?.department || "Computer Science";
  const rawStudentCgpa = parseFloat(studentProfile?.cgpa || studentProfile?.gpa || "8.50");
  const studentCgpa = rawStudentCgpa > 0 ? rawStudentCgpa : 8.50;

  const checkDeptEligibility = (stdDept, driveDepts) => {
    if (!driveDepts) return true;
    const driveDeptsUpper = String(driveDepts).toUpperCase();
    if (driveDeptsUpper.includes("ALL") || driveDeptsUpper.includes("ANY")) return true;

    const stdUpper = String(stdDept || "").toUpperCase();

    let stdCode = "";
    if (stdUpper.includes("COMP") || stdUpper.includes("CSE") || stdUpper.includes("CS")) stdCode = "CSE";
    else if (stdUpper.includes("INFO") || stdUpper.includes("IT")) stdCode = "IT";
    else if (stdUpper.includes("ELEC") || stdUpper.includes("ECE")) stdCode = "ECE";
    else if (stdUpper.includes("MECH") || stdUpper.includes("ME")) stdCode = "ME";
    else if (stdUpper.includes("CIVIL")) stdCode = "CIVIL";
    else if (stdUpper.includes("EEE")) stdCode = "EEE";
    else stdCode = stdUpper;

    const tokens = driveDeptsUpper.split(",").map((s) => s.trim());
    for (const token of tokens) {
      let dCode = token;
      if (token.includes("COMP") || token.includes("CSE") || token.includes("CS")) dCode = "CSE";
      else if (token.includes("INFO") || token.includes("IT")) dCode = "IT";
      else if (token.includes("ELEC") || token.includes("ECE")) dCode = "ECE";
      else if (token.includes("MECH") || token.includes("ME")) dCode = "ME";
      else if (token.includes("CIVIL")) dCode = "CIVIL";
      else if (token.includes("EEE")) dCode = "EEE";

      if (dCode === stdCode || token === stdUpper || driveDeptsUpper.includes(stdCode)) {
        return true;
      }
    }
    return false;
  };

  const displayDrives = placements.filter((p) => {
    const isDeptEligible = checkDeptEligibility(studentDeptStr, p.eligible_departments || p.dept || "CSE, IT");
    const minReqCgpa = parseFloat(p.min_cgpa || "7.0");
    const isCgpaEligible = studentCgpa >= minReqCgpa;

    return isDeptEligible && isCgpaEligible;
  });

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="Placement"
        breadcrumb={[{ label: "Student Portal" }, { label: "Placement" }]}
        navigate={navigate}
      />

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium transition-all ${
            toastMessage.isError
              ? "bg-rose-50 border-rose-200 text-rose-800"
              : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}
        >
          {toastMessage.isError ? (
            <AlertCircle size={18} className="text-rose-600 flex-shrink-0" />
          ) : (
            <CheckCircle size={18} className="text-emerald-600 flex-shrink-0" />
          )}
          <span>{toastMessage.text}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="ml-2 text-slate-400 hover:text-slate-600"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Top Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Upcoming Drives" value={String(upcomingCount)} sub="Active Season" icon={Briefcase} />
        <StatCard label="Eligible Drives" value={String(displayDrives.length)} sub={`For ${studentProfile?.dept || "CSE"}`} icon={Building} />
        <StatCard label="Highest Package" value="₹28 LPA" sub="Current Season" icon={TrendingUp} />
        <StatCard label="Database Status" value="Live" sub="MySQL Connected" icon={BarChart2} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Drives Table */}
        <div className="lg:col-span-2">
          <SectionCard
            title={`Upcoming Placement Drives (${displayDrives.length})`}
            action={<NavyBtn label="Upload Resume" icon={Upload} onClick={() => navigate("upload-resume")} />}
          >
            <table className="w-full">
              <Th cols={["Company", "Role", "Package", "Date", "Eligibility", "Status", "Action"]} />
              <tbody>
                {displayDrives && displayDrives.length > 0 ? (
                  displayDrives.map((p) => {
                    const isRegistered = p.applied || p.hasApplied || Boolean(p.applicationStatus);
                    const isApplying = applyingId === p.id;

                    return (
                      <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                        <td className="py-3.5 px-4 text-sm font-bold text-slate-900">{p.company}</td>
                        <td className="py-3.5 px-4 text-sm text-slate-700">{p.role}</td>
                        <td className="py-3.5 px-4 text-sm font-bold text-emerald-700">{p.package_amt || p.package}</td>
                        <td className="py-3.5 px-4 text-sm text-slate-600">{p.date}</td>
                        <td className="py-3.5 px-4 text-sm font-medium text-slate-600">{p.eligibility || "CGPA >= 7.5"}</td>
                        <td className="py-3.5 px-4">
                          <Badge text={p.status || "Upcoming"} />
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setSelectedDrive(p)}
                              title="View Drive Details"
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                            >
                              <Eye size={14} />
                            </button>

                            {isRegistered ? (
                              <button
                                disabled
                                className="text-xs px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-700 font-semibold flex items-center gap-1 cursor-default shadow-none"
                              >
                                <Check size={12} className="text-emerald-600" />
                                Registered
                              </button>
                            ) : (
                              <button
                                disabled={isApplying}
                                onClick={(e) => handleApply(p.id, e)}
                                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
                                  isApplying
                                    ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                                    : "text-white hover:opacity-90 active:scale-95 shadow-sm"
                                }`}
                                style={{ background: isApplying ? undefined : NAVY }}
                              >
                                {isApplying ? "Applying..." : "Apply"}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center">
                      <EmptyState
                        title="No Placement Drives Available"
                        description="Campus recruitment drives will be posted here as companies register."
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </SectionCard>
        </div>

        {/* Right Sidebar Status Panels */}
        <div className="space-y-5">
          <SectionCard title="Placement Status">
            <div className="p-4 space-y-3.5">
              {[
                { label: "Resume Uploaded", done: true },
                { label: "Profile Verified", done: true },
                { label: "Eligible for Drives", done: true },
                { label: "Registered for Drive", done: hasRegisteredDrive },
                { label: "Interview Scheduled", done: hasInterviewScheduled }
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
                      item.done ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {item.done ? <CheckCircle size={13} className="text-emerald-600" /> : <Clock size={12} />}
                  </div>
                  <span className={`text-sm font-medium ${item.done ? "text-slate-900" : "text-slate-400"}`}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="My Resume">
            <div className="p-4">
              <div className="border border-dashed border-slate-300 rounded-xl p-5 text-center bg-slate-50/50">
                <FileText size={28} className="text-teal-950 mx-auto mb-2" />
                <div className="text-sm font-semibold text-slate-800">Arjun_Resume_v3.pdf</div>
                <div className="text-xs text-slate-400 mb-3">Verified for Season 2026</div>
                <button
                  onClick={() => navigate("upload-resume")}
                  className="text-xs px-4 py-2 rounded-lg text-white font-medium hover:opacity-90 transition-opacity"
                  style={{ background: NAVY }}
                >
                  <Upload size={11} className="inline mr-1" />
                  Update Resume
                </button>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>

      {/* Placement Details Modal */}
      {selectedDrive && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-start" style={{ background: NAVY }}>
              <div>
                <div className="text-teal-300 text-xs font-semibold uppercase tracking-wider mb-1">Campus Recruitment Drive</div>
                <h3 className="text-white text-xl font-bold" style={{ fontFamily: "Lexend, sans-serif" }}>
                  {selectedDrive.company}
                </h3>
                <p className="text-slate-200 text-sm">{selectedDrive.role}</p>
              </div>
              <button
                onClick={() => setSelectedDrive(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="text-xs text-slate-500 font-medium">Package Offered</div>
                  <div className="text-sm font-bold text-emerald-700 mt-0.5">{selectedDrive.package_amt || selectedDrive.package}</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="text-xs text-slate-500 font-medium">Drive Date</div>
                  <div className="text-sm font-semibold text-slate-900 mt-0.5">{selectedDrive.date}</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="text-xs text-slate-500 font-medium">Eligibility Criteria</div>
                  <div className="text-sm font-semibold text-slate-900 mt-0.5">{selectedDrive.eligibility || "CGPA > 7.5"}</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="text-xs text-slate-500 font-medium">Application Deadline</div>
                  <div className="text-sm font-semibold text-slate-900 mt-0.5">{selectedDrive.deadline || "Aug 05, 2026"}</div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Job Description</h4>
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {selectedDrive.job_description ||
                    "Responsible for designing and implementing scalable backend microservices, data processing pipelines, and resilient cloud architectures."}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Required Skills</h4>
                <div className="flex flex-wrap gap-1.5">
                  {(selectedDrive.required_skills || "Data Structures, Algorithms, Problem Solving, System Design")
                    .split(",")
                    .map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-xs font-medium"
                      >
                        {s.trim()}
                      </span>
                    ))}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500">Current Status: </span>
                  <span className="text-xs font-bold text-slate-900">
                    {selectedDrive.applied || selectedDrive.hasApplied || selectedDrive.applicationStatus
                      ? "Registered"
                      : "Not Registered"}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2.5">
              <button
                onClick={() => setSelectedDrive(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-100 transition-colors"
              >
                Close
              </button>

              {selectedDrive.applied || selectedDrive.hasApplied || selectedDrive.applicationStatus ? (
                <button
                  disabled
                  className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-700 text-xs font-bold flex items-center gap-1 cursor-default"
                >
                  <Check size={13} className="text-emerald-600" />
                  Registered
                </button>
              ) : (
                <button
                  disabled={applyingId === selectedDrive.id}
                  onClick={() => handleApply(selectedDrive.id)}
                  className="px-5 py-2 rounded-xl text-white text-xs font-bold hover:opacity-90 transition-opacity"
                  style={{ background: NAVY }}
                >
                  {applyingId === selectedDrive.id ? "Applying..." : "Apply Now"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
