import api from "./axiosConfig";
import { assignmentService } from "./assignmentService.js";
import { academicService } from "./academicService.js";

export const studentService = {
  // Student Profile
  getProfile: async () => {
    const res = await api.get("/student/profile");
    return res.data;
  },
  updateProfile: async (data) => {
    const res = await api.put("/student/profile", data);
    return res.data;
  },

  // Student Dashboard Stats
  getDashboardStats: async () => {
    const res = await api.get("/student/dashboard/stats");
    return res.data;
  },

  // Student Upcoming Exams
  getUpcomingExams: async () => {
    const res = await api.get("/student/exams/upcoming");
    return res.data;
  },

  // Student Notifications
  getNotifications: async () => {
    const res = await api.get("/academic/notifications");
    return {
      unreadCount: 0,
      notifications: res.data || []
    };
  },

  // Student Marks Module (Spec-Compliant)
  getStudentMarksModule: async (studentId = "1") => {
    const res = await api.get(`/marks/student/${encodeURIComponent(studentId)}`);
    return res.data;
  },

  getStudentSgpa: async (studentId = "1", semester = "1") => {
    const res = await api.get(`/marks/student/${encodeURIComponent(studentId)}/sgpa/${encodeURIComponent(semester)}`);
    return res.data;
  },

  // Student Attendance
  getAttendance: async () => {
    const res = await api.get("/student/attendance");
    return res.data;
  },
  getAttendanceSummary: async () => {
    const res = await api.get("/student/attendance");
    return res.data;
  },

  // Student Attendance Calendar Heatmap
  getAttendanceCalendar: async () => {
    return Array.from({ length: 30 }, (_, i) => ({
      date: `2026-07-${String(i + 1).padStart(2, "0")}`,
      status: (i + 1) % 7 === 0 ? "holiday" : (i + 1) % 5 === 0 ? "absent" : "present"
    }));
  },

  // Student Assignments (Delegated to canonical assignmentService)
  getAssignments: async () => {
    return assignmentService.getStudentAssignments();
  },

  // Submit Assignment (Supports File, FormData, or filename string)
  submitAssignment: async (id, fileOrFormData) => {
    return assignmentService.submitAssignment(id, fileOrFormData);
  },

  // Student Exam Schedule
  getExamSchedule: async () => {
    const res = await api.get("/student/exams/schedule");
    return res.data;
  },

  // Student Exam Results
  getExamResults: async () => {
    const res = await api.get("/student/results");
    return res.data;
  },

  // Student Scholarships
  getAvailableScholarships: async () => {
    const res = await api.get("/scholarships");
    return res.data;
  },

  // Apply for Scholarship
  applyScholarship: async (scholarshipId, data) => {
    return academicService.applyScholarship(scholarshipId, data);
  },

  // Student Internships
  getAvailableInternships: async () => {
    return academicService.getInternships();
  },

  // Apply for Internship
  applyInternship: async (internshipId, data) => {
    return academicService.applyInternship(internshipId, data);
  },

  // Student Placement Drives
  getPlacementDrives: async () => {
    return academicService.getPlacements();
  },

  // Apply for Placement
  applyPlacement: async (placementId, data) => {
    return academicService.applyPlacement(placementId, data);
  },

  // Student Grievance History
  getGrievances: async () => {
    const res = await api.get("/complaints");
    return res.data;
  },

  // Submit Grievance
  submitGrievance: async (data) => {
    const res = await api.post("/complaints", data);
    return res.data;
  },

  // Student Timetable
  getTimetable: async (params = {}) => {
    const res = await api.get("/student/timetable", { params });
    return res.data;
  }
};
