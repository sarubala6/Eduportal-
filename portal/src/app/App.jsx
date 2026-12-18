import { useState, useEffect } from "react";
import { Toast } from "./components/common/Toast.jsx";
import { Header } from "./components/layout/Header.jsx";
import { Sidebar } from "./components/layout/Sidebar.jsx";
import { AdminAnalytics } from "./pages/admin/AdminAnalytics.jsx";
import { AdminAttendanceReports } from "./pages/admin/AdminAttendanceReports.jsx";
import { AdminComplaints } from "./pages/admin/AdminComplaints.jsx";
import { AdminCourses } from "./pages/admin/AdminCourses.jsx";
import { AdminDashboard } from "./pages/admin/AdminDashboard.jsx";
import { AdminDepartments } from "./pages/admin/AdminDepartments.jsx";
import { AdminExamReports } from "./pages/admin/AdminExamReports.jsx";
import { AdminFaculty } from "./pages/admin/AdminFaculty.jsx";
import { AdminPlacements } from "./pages/admin/AdminPlacements.jsx";
import { AdminScholarships } from "./pages/admin/AdminScholarships.jsx";
import { AdminStudents } from "./pages/admin/AdminStudents.jsx";
import { AdminTimetable } from "./pages/admin/AdminTimetable.jsx";
import { AdminUserManagement } from "./pages/admin/AdminUserManagement.jsx";
import { ForgotPasswordPage } from "./pages/auth/ForgotPasswordPage.jsx";
import { ResetPasswordPage } from "./pages/auth/ResetPasswordPage.jsx";
import { LandingPage } from "./pages/auth/LandingPage.jsx";
import { LoginPage } from "./pages/auth/LoginPage.jsx";
import { FacultyAnalytics } from "./pages/faculty/FacultyAnalytics.jsx";
import { FacultyAssignments } from "./pages/faculty/FacultyAssignments.jsx";
import { FacultyAttendance } from "./pages/faculty/FacultyAttendance.jsx";
import { FacultyClasses } from "./pages/faculty/FacultyClasses.jsx";
import { FacultyDashboard } from "./pages/faculty/FacultyDashboard.jsx";
import { FacultyExams } from "./pages/faculty/FacultyExams.jsx";
import { FacultyMarks } from "./pages/faculty/FacultyMarks.jsx";
import { FacultyResults } from "./pages/faculty/FacultyResults.jsx";
import { FacultyStudents } from "./pages/faculty/FacultyStudents.jsx";
import { FacultyTimetable } from "./pages/faculty/FacultyTimetable.jsx";
import { FacultySubmissions } from "./pages/faculty/FacultySubmissions.jsx";
import { HodDashboard } from "./pages/hod/HodDashboard.jsx";
import { HodAssignClasses } from "./pages/hod/HodAssignClasses.jsx";
import { HodFacultyList } from "./pages/hod/HodFacultyList.jsx";
import { HodStudentList } from "./pages/hod/HodStudentList.jsx";
import { ApplicationStatus } from "./pages/shared/ApplicationStatus.jsx";
import { ApplyForm } from "./pages/shared/ApplyForm.jsx";
import { ComplaintSubmit } from "./pages/shared/ComplaintSubmit.jsx";
import { EntityForm } from "./pages/shared/EntityForm.jsx";
import { ExportPDF } from "./pages/shared/ExportPDF.jsx";
import { FacultyDetails } from "./pages/shared/FacultyDetails.jsx";
import { NotificationDetails } from "./pages/shared/NotificationDetails.jsx";
import { Notifications } from "./pages/shared/Notifications.jsx";
import { ProfilePage } from "./pages/shared/ProfilePage.jsx";
import { ResultDetails } from "./pages/shared/ResultDetails.jsx";
import { SettingsPage } from "./pages/shared/SettingsPage.jsx";
import { SimpleDetail } from "./pages/shared/SimpleDetail.jsx";
import { StudentDetails } from "./pages/shared/StudentDetails.jsx";
import { UploadAssignment } from "./pages/shared/UploadAssignment.jsx";
import { UploadResume } from "./pages/shared/UploadResume.jsx";
import { StudentAI } from "./pages/student/StudentAI.jsx";
import { StudentAssignments } from "./pages/student/StudentAssignments.jsx";
import { StudentAttendance } from "./pages/student/StudentAttendance.jsx";
import { StudentDashboard } from "./pages/student/StudentDashboard.jsx";
import { StudentExams } from "./pages/student/StudentExams.jsx";
import { StudentGrievance } from "./pages/student/StudentGrievance.jsx";
import { StudentInternship } from "./pages/student/StudentInternship.jsx";
import { StudentPlacement } from "./pages/student/StudentPlacement.jsx";
import { StudentScholarship } from "./pages/student/StudentScholarship.jsx";
import { StudentTimetable } from "./pages/student/StudentTimetable.jsx";
import { adminService } from "../api/adminService.js";
import { academicService } from "../api/academicService.js";
import { studentService } from "../api/studentService.js";

export function canAccessPage(page, role) {
  if (!page || page === "landing" || page === "login" || page === "forgot-password" || page === "reset-password") {
    return true;
  }
  const r = (role || "").toLowerCase();
  const p = (page || "").toLowerCase();

  // Detail view pages accessible by admin
  if (p === "faculty-details" || p === "student-details") {
    return r === "admin" || r === "faculty" || r === "student";
  }

  if (p.startsWith("admin-")) {
    return r === "admin";
  }
  if (p.startsWith("faculty-")) {
    return r === "faculty";
  }
  if (p.startsWith("student-")) {
    return r === "student";
  }
  return true;
}

export function getDashboardForRole(role) {
  const r = (role || "").toLowerCase();
  if (r === "admin") return "admin-dashboard";
  if (r === "faculty") return "faculty-dashboard";
  return "student-dashboard";
}

export default function App() {
  const [pageStack, setPageStack] = useState(["landing"]);
  const [role, setRole] = useState("student");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toast, setToast] = useState(null);
  const showToast = (message) => setToast(message);
  
  const [studentProfile, setStudentProfile] = useState(null);
  const [studentsList, setStudentsList] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [departmentsList, setDepartmentsList] = useState([]);
  const [coursesList, setCoursesList] = useState([]);
  const [scholarshipCatalog, setScholarshipCatalog] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [formContext, setFormContext] = useState(null);
  const [selectedEntity, setSelectedEntity] = useState(null);

  const fetchStudentProfile = async () => {
    try {
      const data = await studentService.getProfile();
      setStudentProfile(data);
    } catch (e) {
      console.warn("Could not fetch student profile dynamically:", e);
    }
  };

  const refreshAllDataFromMySQL = async () => {
    try {
      const [st, fc, dp, cr, sc, us] = await Promise.allSettled([
        adminService.getStudents(),
        adminService.getFaculty(),
        adminService.getDepartments(),
        adminService.getCourses(),
        adminService.getScholarships(),
        adminService.getUsers()
      ]);
      if (st.status === "fulfilled") setStudentsList(st.value || []);
      if (fc.status === "fulfilled") setFacultyList(fc.value || []);
      if (dp.status === "fulfilled") setDepartmentsList(dp.value || []);
      if (cr.status === "fulfilled") setCoursesList(cr.value || []);
      if (sc.status === "fulfilled") setScholarshipCatalog(sc.value || []);
      if (us.status === "fulfilled") setUsersList(us.value || []);
    } catch (e) {
      console.error("Failed to load data from backend API:", e);
    }
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("token")) {
      setPageStack(["reset-password"]);
      return;
    }
    const savedToken = localStorage.getItem("token");
    const savedRole = localStorage.getItem("role");
    if (savedToken && savedRole) {
      setRole(savedRole.toLowerCase());
      setPageStack([getDashboardForRole(savedRole)]);
      fetchStudentProfile();
      refreshAllDataFromMySQL();
    }
  }, []);

  const currentPage = pageStack[pageStack.length - 1];

  const navigate = (page, entity = null) => {
    const currentRole = (localStorage.getItem("role") || role).toLowerCase();
    if (!canAccessPage(page, currentRole)) {
      showToast({ message: `Access denied. Page '${page}' is restricted for role '${currentRole}'.`, type: "error" });
      return;
    }
    if (entity) setSelectedEntity(entity);
    setPageStack([page]);
    refreshAllDataFromMySQL();
    fetchStudentProfile();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pushPage = (page, entity = null) => {
    const currentRole = (localStorage.getItem("role") || role).toLowerCase();
    if (!canAccessPage(page, currentRole)) {
      showToast({ message: `Access denied. Page '${page}' is restricted for role '${currentRole}'.`, type: "error" });
      return;
    }
    if (entity) setSelectedEntity(entity);
    setPageStack(prev => [...prev, page]);
    refreshAllDataFromMySQL();
    fetchStudentProfile();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goBack = () => {
    if (pageStack.length > 1) {
      setPageStack(prev => prev.slice(0, -1));
      refreshAllDataFromMySQL();
    }
  };

  const handleLogin = (userRole) => {
    const cleanRole = (userRole || "student").toLowerCase();
    setRole(cleanRole);
    setPageStack([getDashboardForRole(cleanRole)]);
    fetchStudentProfile();
    refreshAllDataFromMySQL();
  };

  const handleLogout = () => {
    localStorage.clear();
    setRole("student");
    setPageStack(["landing"]);
  };

  const openForm = (type, mode = "add", data = null) => {
    setFormContext({ type, mode, data });
    setPageStack(prev => [...prev, "entity-form"]);
  };

  const handleEntitySave = async (formData) => {
    if (!formContext) return;
    const { type, mode, data: orig } = formContext;
    const isEdit = mode === "edit";
    const entityId = orig?.id || formData.id || formData.code;

    try {
      if (type === "student") {
        if (isEdit) await adminService.updateStudent(entityId, formData);
        else await adminService.createStudent(formData);
      } else if (type === "faculty") {
        if (isEdit) await adminService.updateFaculty(entityId, formData);
        else await adminService.createFaculty(formData);
      } else if (type === "department") {
        if (isEdit) await adminService.updateDepartment(formData);
        else await adminService.createDepartment(formData);
      } else if (type === "subject" || type === "course") {
        if (isEdit) await adminService.updateCourse(formData);
        else await adminService.createSubject(formData);
      } else if (type === "scholarship") {
        if (isEdit) await adminService.updateScholarship(formData);
        else await adminService.createScholarship(formData);
      } else if (type === "placement") {
        if (isEdit) await adminService.updatePlacement(entityId, formData);
        else await adminService.createPlacement(formData);
      } else if (type === "user") {
        if (isEdit) await adminService.updateUser(formData);
        else await adminService.createUser(formData);
      }

      showToast({ message: `${type.toUpperCase()} ${isEdit ? "updated" : "created"} successfully in MySQL!`, type: "success" });
      await refreshAllDataFromMySQL();
      goBack();
    } catch (err) {
      console.error(`Failed to save ${type}:`, err);
      showToast({ message: `Failed to save ${type}: ${err.response?.data?.error || err.message}`, type: "error" });
      throw err;
    }
  };

  const handleEntityDelete = async (type, setStateFn, id, name) => {
    if (!window.confirm(`Are you sure you want to delete ${name || id}?`)) return;
    try {
      if (type === "student") await adminService.deleteStudent(id);
      else if (type === "faculty") await adminService.deleteFaculty(id);
      else if (type === "department") await adminService.deleteDepartment(id);
      else if (type === "subject" || type === "course") await adminService.deleteSubject(id);
      else if (type === "scholarship") await adminService.deleteScholarship(id);
      else if (type === "placement") await adminService.deletePlacement(id);
      else if (type === "complaint" || type === "grievance") await adminService.deleteComplaint(id);
      else if (type === "user") await adminService.deleteUser(id);

      showToast({ message: `${type.toUpperCase()} deleted successfully from MySQL!`, type: "success" });
      await refreshAllDataFromMySQL();
    } catch (err) {
      console.error(`Failed to delete ${type}:`, err);
      showToast({ message: `Failed to delete ${type}: ${err.response?.data?.error || err.message}`, type: "error" });
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case "landing":
        return <LandingPage navigate={navigate} onNavigate={navigate} />;
      case "login":
        return <LoginPage onLogin={handleLogin} navigate={navigate} showToast={showToast} />;
      case "forgot-password":
        return <ForgotPasswordPage navigate={navigate} showToast={showToast} />;
      case "reset-password":
        return <ResetPasswordPage navigate={navigate} showToast={showToast} />;

      // Student Pages
      case "student-dashboard":
        return <StudentDashboard navigate={navigate} pushPage={pushPage} studentProfile={studentProfile} />;
      case "student-attendance":
        return <StudentAttendance navigate={navigate} />;
      case "student-assignments":
        return <StudentAssignments navigate={navigate} pushPage={pushPage} />;
      case "student-exams":
        return <StudentExams navigate={navigate} pushPage={pushPage} />;
      case "student-scholarship":
        return <StudentScholarship navigate={navigate} pushPage={pushPage} />;
      case "student-internship":
        return <StudentInternship navigate={navigate} pushPage={pushPage} />;
      case "student-placement":
        return <StudentPlacement navigate={navigate} pushPage={pushPage} />;
      case "student-grievance":
        return <StudentGrievance navigate={navigate} pushPage={pushPage} showToast={showToast} />;
      case "student-ai":
        return <StudentAI navigate={navigate} />;
      case "student-timetable":
        return <StudentTimetable navigate={navigate} />;
      case "student-results":
      case "result-details":
        return <ResultDetails navigate={navigate} goBack={goBack} />;

      // Faculty Pages
      case "faculty-dashboard":
        return <FacultyDashboard navigate={navigate} />;
      case "faculty-classes":
        return <FacultyClasses navigate={navigate} />;
      case "faculty-timetable":
        return <FacultyTimetable navigate={navigate} />;
      case "faculty-attendance":
        return <FacultyAttendance navigate={navigate} showToast={showToast} />;
      case "faculty-assignments":
        return <FacultyAssignments navigate={navigate} showToast={showToast} />;
      case "faculty-submissions":
        return <FacultySubmissions navigate={navigate} assignmentId="FA101" />;
      case "faculty-marks":
        return <FacultyMarks navigate={navigate} showToast={showToast} />;
      case "faculty-results":
        return <FacultyResults navigate={navigate} showToast={showToast} />;
      case "faculty-students":
        return <FacultyStudents navigate={navigate} />;
      case "faculty-exams":
        return <FacultyExams navigate={navigate} />;
      case "faculty-analytics":
        return <FacultyAnalytics navigate={navigate} />;

      // HOD Pages
      case "hod-dashboard":
        return <HodDashboard navigate={navigate} />;
      case "hod-assign-classes":
        return <HodAssignClasses navigate={navigate} />;
      case "hod-faculty":
        return <HodFacultyList navigate={navigate} />;
      case "hod-students":
        return <HodStudentList navigate={navigate} />;

      // Admin Pages
      case "admin-dashboard":
        return <AdminDashboard navigate={navigate} showToast={showToast} />;
      case "admin-students":
        return <AdminStudents navigate={navigate} students={studentsList} openForm={openForm} onDelete={(id, name) => handleEntityDelete("student", setStudentsList, id, name)} onRefresh={refreshAllDataFromMySQL} />;
      case "admin-faculty":
        return <AdminFaculty navigate={navigate} faculty={facultyList} openForm={openForm} onDelete={(id, name) => handleEntityDelete("faculty", setFacultyList, id, name)} onRefresh={refreshAllDataFromMySQL} />;
      case "admin-departments":
        return <AdminDepartments navigate={navigate} departments={departmentsList} openForm={openForm} onDelete={(id, name) => handleEntityDelete("department", setDepartmentsList, id, name)} onRefresh={refreshAllDataFromMySQL} />;
      case "admin-courses":
        return <AdminCourses navigate={navigate} courses={coursesList} openForm={openForm} onDelete={(id, name) => handleEntityDelete("course", setCoursesList, id, name)} onRefresh={refreshAllDataFromMySQL} />;
      case "admin-timetable":
        return <AdminTimetable navigate={navigate} />;
      case "admin-attendance-reports":
        return <AdminAttendanceReports navigate={navigate} />;
      case "admin-exam-reports":
        return <AdminExamReports navigate={navigate} />;
      case "admin-scholarships":
        return <AdminScholarships navigate={navigate} scholarships={scholarshipCatalog} openForm={openForm} onDelete={(id, name) => handleEntityDelete("scholarship", setScholarshipCatalog, id, name)} onRefresh={refreshAllDataFromMySQL} />;
      case "admin-placements":
        return <AdminPlacements navigate={navigate} openForm={openForm} onDelete={(id, company) => handleEntityDelete("placement", null, id, company)} onRefresh={refreshAllDataFromMySQL} />;
      case "admin-complaints":
        return <AdminComplaints navigate={navigate} showToast={showToast} />;
      case "admin-analytics":
        return <AdminAnalytics navigate={navigate} />;
      case "admin-user-management":
        return <AdminUserManagement navigate={navigate} users={usersList} openForm={openForm} onDelete={(id, name) => handleEntityDelete("user", setUsersList, id, name)} onRefresh={refreshAllDataFromMySQL} />;

      // Shared / Detail Pages
      case "export-pdf":
        return <ExportPDF goBack={goBack} />;
      case "upload-assignment":
        return <UploadAssignment assignment={selectedEntity} goBack={goBack} navigate={navigate} role={role} onSubmitted={refreshAllDataFromMySQL} />;
      case "upload-resume":
        return <UploadResume goBack={goBack} />;
      case "scholarship-apply": {
        const s = selectedEntity || {};
        return <ApplyForm
          title="Scholarship Application"
          subtitle={`${s.name || "Scholarship"} — ${s.provider || "Trust"} · ${s.amount || ""}`}
          goBack={goBack}
          refId={s.id || "SCH001"}
          scholarship={s}
          onSubmitted={fetchStudentProfile}
          fields={[
            ["Student Name", studentProfile?.name || "Student"],
            ["Roll Number", studentProfile?.rollNo || studentProfile?.id || "U001"],
            ["Department", studentProfile?.department || studentProfile?.dept || "Computer Science"],
            ["Current CGPA", studentProfile?.cgpa ? String(studentProfile.cgpa) : "N/A"],
            ["Scholarship", s.name || "Merit Excellence Award"],
            ["Amount", s.amount || "₹50,000"]
          ]}
        />;
      }
      case "internship-apply": {
        const intObj = selectedEntity || {};
        return <ApplyForm
          type="internship"
          title="Internship Application"
          subtitle={`${intObj.company || "Company"} — ${intObj.role || "Intern"} · ${intObj.stipend || ""}`}
          goBack={goBack}
          refId={intObj.id || "INT001"}
          entity={intObj}
          internship={intObj}
          onSubmitted={fetchStudentProfile}
          fields={[
            ["Student Name", studentProfile?.name || "Student"],
            ["Roll Number", studentProfile?.rollNo || studentProfile?.id || "U001"],
            ["Department", studentProfile?.department || studentProfile?.dept || "Computer Science"],
            ["Current CGPA", studentProfile?.cgpa ? String(studentProfile.cgpa) : "N/A"],
            ["Company", intObj.company || "TCS Digital"],
            ["Role", intObj.role || "Software Intern"]
          ]}
        />;
      }
      case "placement-apply": {
        const plc = selectedEntity || {};
        return <ApplyForm
          type="placement"
          title="Placement Drive Application"
          subtitle={`${plc.company || "Company"} — ${plc.role || "Software Engineer"} · ${plc.package_amt || plc.package || ""}`}
          goBack={goBack}
          refId={plc.id || "P001"}
          entity={plc}
          placement={plc}
          onSubmitted={fetchStudentProfile}
          fields={[
            ["Student Name", studentProfile?.name || "Student"],
            ["Roll Number", studentProfile?.rollNo || studentProfile?.id || "U001"],
            ["Department", studentProfile?.department || studentProfile?.dept || "Computer Science"],
            ["Current CGPA", studentProfile?.cgpa ? String(studentProfile.cgpa) : "N/A"],
            ["Company", plc.company || "Google India"],
            ["Role", plc.role || "Software Engineer"]
          ]}
        />;
      }
      case "complaint-submit":
        return <ComplaintSubmit goBack={goBack} navigate={navigate} showToast={showToast} />;
      case "student-details":
        return <StudentDetails student={selectedEntity} goBack={goBack} />;
      case "faculty-details":
        return <FacultyDetails faculty={selectedEntity} goBack={goBack} />;
      case "profile":
        return <ProfilePage navigate={navigate} studentProfile={studentProfile} onProfileUpdated={fetchStudentProfile} showToast={showToast} />;
      case "settings":
        return <SettingsPage navigate={navigate} showToast={showToast} />;
      case "entity-form":
        return <EntityForm context={formContext} goBack={goBack} onSave={handleEntitySave} showToast={showToast} />;

      default:
        return <StudentDashboard navigate={navigate} pushPage={pushPage} studentProfile={studentProfile} />;
    }
  };

  const isAuthPage = ["landing", "login", "forgot-password"].includes(currentPage);

  if (isAuthPage) {
    return (
      <div className="min-h-screen bg-slate-50 font-sans">
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        {renderPage()}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 font-sans">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <Header
        role={role}
        navigate={navigate}
        pushPage={pushPage}
        onLogout={handleLogout}
        studentProfile={studentProfile}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          navigate={navigate}
          currentPage={currentPage}
          role={role}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}
