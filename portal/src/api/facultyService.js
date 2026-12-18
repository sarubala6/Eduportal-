import api from "./axiosConfig";

export const facultyService = {
  // Faculty Profile
  getProfile: async () => {
    const res = await api.get("/faculty/profile");
    return res.data;
  },

  // Faculty Dashboard Stats
  getDashboardStats: async () => {
    const res = await api.get("/faculty/dashboard/stats");
    return res.data;
  },

  // Today's Classes
  getTodayClasses: async () => {
    const res = await api.get("/faculty/classes/today");
    return res.data;
  },

  // Quick Action Counts
  getQuickActionCounts: async () => {
    const res = await api.get("/faculty/dashboard/stats");
    return {
      pendingAttendance: res.data?.pendingAttendance ?? 0,
      pendingAssignmentReviews: res.data?.pendingReviews ?? 0,
      pendingMarksEntry: res.data?.pendingMarksEntry ?? 0
    };
  },

  // Faculty Weekly Timetable & Classes
  getTimetable: async () => {
    const res = await api.get("/faculty/timetable");
    return res.data;
  },
  getFacultyTimetable: async (facultyId = "") => {
    const url = facultyId ? `/faculty/timetable/${facultyId}` : "/faculty/timetable";
    const res = await api.get(url);
    return res.data;
  },

  getClasses: async () => {
    const res = await api.get("/faculty/classes");
    return res.data;
  },
  getClassDetail: async (classId) => {
    const res = await api.get(`/faculty/classes/${encodeURIComponent(classId)}`);
    return res.data;
  },

  // Faculty Students List
  getStudents: async (subject = "", batch = "", semester = "") => {
    const res = await api.get("/faculty/students", {
      params: { subject, batch, semester }
    });
    return res.data;
  },

  // Faculty Student Performance Detail
  getStudentPerformance: async (rollNo) => {
    const res = await api.get(`/students/${rollNo}`);
    return res.data;
  },

  // Attendance Sessions
  getAttendanceSessions: async (subject = "Data Structures", date = "2026-07-01") => {
    const res = await api.get("/faculty/attendance/sessions", {
      params: { subject, date }
    });
    return res.data;
  },

  // Mark Attendance
  markAttendance: async (data) => {
    const res = await api.post("/faculty/attendance", data);
    return res.data;
  },

  // Faculty Created Assignments
  getAssignments: async () => {
    const res = await api.get("/faculty/assignments");
    return res.data;
  },

  // Create Assignment
  createAssignment: async (data) => {
    const res = await api.post("/faculty/assignments", data);
    return res.data;
  },

  // Grade Assignment
  gradeAssignment: async (id, marks) => {
    const res = await api.put(`/faculty/assignments/${id}/grade`, { marks });
    return res.data;
  },

  // Faculty Exams
  getExams: async () => {
    const res = await api.get("/faculty/exams");
    return res.data;
  },

  createExam: async (data) => {
    const res = await api.post("/faculty/exams", data);
    return res.data;
  },

  // Faculty Marks
  getMarks: async (subject = "Data Structures (CS301)", exam = "Mid-Term 1 (Max: 30)") => {
    const res = await api.get("/faculty/marks", {
      params: { subject, exam }
    });
    return res.data;
  },

  saveMarks: async (data) => {
    const res = await api.post("/faculty/marks", data);
    return res.data;
  },

  // Real Backend Marks Workflow Helpers
  getFacultyCourses: async (email = "") => {
    const url = email ? `/faculty/${encodeURIComponent(email)}/courses` : "/faculty/courses";
    const res = await api.get(url);
    return res.data;
  },

  getCourseStudents: async (courseCode, semester = "S1") => {
    const res = await api.get(`/courses/${encodeURIComponent(courseCode)}/students`, {
      params: { semester }
    });
    return res.data;
  },

  getCourseMarks: async (courseCode, semester = "S1") => {
    const res = await api.get(`/marks/${encodeURIComponent(courseCode)}/${encodeURIComponent(semester)}`);
    return res.data;
  },

  saveRealMarks: async (payload) => {
    const res = await api.post("/marks/save", payload);
    return res.data;
  },

  // Real Spec-Compliant Student Marks Entry & Assignment Subject API Methods
  getFacultySubjects: async (facultyId = "") => {
    const url = facultyId ? `/faculty/subjects/${encodeURIComponent(facultyId)}` : "/faculty/subjects";
    const res = await api.get(url);
    return res.data;
  },

  getMarksStudents: async (department, year, semester, subjectCode) => {
    const res = await api.get("/marks/students", {
      params: { department, year, semester, subjectCode }
    });
    return res.data;
  },

  saveMarksModule: async (payload) => {
    const res = await api.post("/marks/save", payload);
    return res.data;
  },

  // Faculty Results Summary
  getResults: async () => {
    const res = await api.get("/faculty/results");
    return res.data;
  },

  // Faculty Analytics
  getAnalytics: async () => {
    const res = await api.get("/faculty/analytics");
    return res.data;
  }
};
