import api from "./axiosConfig";

export const adminService = {
  // Admin Dashboard Stats
  getDashboardStats: async () => {
    const res = await api.get("/admin/dashboard/stats");
    return res.data;
  },

  // Dashboard Courses Summary
  getCoursesSummary: async () => {
    const res = await api.get("/courses");
    return res.data;
  },

  // Admin Dashboard Recent Activity
  getRecentActivity: async () => {
    const res = await api.get("/academic/notifications");
    return res.data;
  },

  // Students CRUD -> Canonical: /api/students
  getStudents: async () => {
    const res = await api.get("/students");
    return res.data;
  },
  getStudentById: async (id) => {
    const res = await api.get(`/students/${id}`);
    return res.data;
  },
  createStudent: async (data) => {
    const res = await api.post("/students", data);
    return res.data;
  },
  updateStudent: async (id, data) => {
    const res = await api.put(`/students/${id}`, data);
    return res.data;
  },
  deleteStudent: async (id) => {
    const res = await api.delete(`/students/${id}`);
    return res.data;
  },

  // Faculty CRUD -> Canonical: /api/faculty
  getFaculty: async () => {
    const res = await api.get("/faculty");
    return res.data;
  },
  getFacultyById: async (id) => {
    const res = await api.get(`/faculty/${id}`);
    return res.data;
  },
  getFacultyStatistics: async () => {
    const res = await api.get("/faculty/statistics");
    return res.data;
  },
  createFaculty: async (data) => {
    const res = await api.post("/faculty", data);
    return res.data;
  },
  updateFaculty: async (id, data) => {
    const res = await api.put(`/faculty/${id}`, data);
    return res.data;
  },
  deleteFaculty: async (id) => {
    const res = await api.delete(`/faculty/${id}`);
    return res.data;
  },

  // Departments CRUD -> Canonical: /api/departments
  getDepartments: async () => {
    const res = await api.get("/departments");
    return res.data;
  },
  getDepartmentById: async (id) => {
    const res = await api.get(`/departments/${id}`);
    return res.data;
  },
  createDepartment: async (data) => {
    const res = await api.post("/departments", data);
    return res.data;
  },
  updateDepartment: async (data) => {
    const id = data.id || data.code;
    const res = await api.put(`/departments/${id}`, data);
    return res.data;
  },
  deleteDepartment: async (id) => {
    const res = await api.delete(`/departments/${id}`);
    return res.data;
  },

  // Courses & Subjects CRUD -> Canonical: /api/admin/subjects or /api/subjects
  getSubjects: async (params = {}) => {
    const res = await api.get("/admin/subjects", { params });
    return res.data;
  },
  createSubject: async (data) => {
    const res = await api.post("/admin/subjects", data);
    return res.data;
  },
  deleteSubject: async (id) => {
    const res = await api.delete(`/admin/subjects/${id}`);
    return res.data;
  },
  getCourses: async (params = {}) => {
    const res = await api.get("/admin/subjects", { params });
    return res.data;
  },
  getCourseById: async (id) => {
    const res = await api.get(`/courses/${id}`);
    return res.data;
  },
  createCourse: async (data) => {
    const res = await api.post("/admin/subjects", data);
    return res.data;
  },
  updateCourse: async (data) => {
    const id = data.id || data.code;
    const res = await api.put(`/courses/${id}`, data);
    return res.data;
  },
  updateSubject: async (data) => {
    const id = data.id || data.code;
    const res = await api.put(`/courses/${id}`, data);
    return res.data;
  },
  deleteCourse: async (id) => {
    const res = await api.delete(`/admin/subjects/${id}`);
    return res.data;
  },

  // Timetable Management -> Canonical: /api/admin/timetable
  getTimetable: async (params = {}) => {
    const res = await api.get("/admin/timetable", { params });
    return res.data;
  },
  createTimetableSlot: async (data) => {
    const res = await api.post("/admin/timetable", data);
    return res.data;
  },
  updateTimetableSlot: async (id, data) => {
    const res = await api.put(`/admin/timetable/${id}`, data);
    return res.data;
  },
  deleteTimetableSlot: async (id) => {
    const res = await api.delete(`/admin/timetable/${id}`);
    return res.data;
  },
  downloadTimetableTemplate: async () => {
    const res = await api.get("/admin/timetable/template", { responseType: "blob" });
    const url = window.URL.createObjectURL(new Blob([res.data], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "timetable_upload_template.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
  bulkUploadTimetable: async (fileOrFormData) => {
    let payload = fileOrFormData;
    let headers = {};
    if (fileOrFormData instanceof File) {
      payload = new FormData();
      payload.append("file", fileOrFormData);
      headers["Content-Type"] = "multipart/form-data";
    }
    const res = await api.post("/admin/timetable/bulk", payload, { headers });
    return res.data;
  },

  // Attendance Reports -> /api/admin/attendance/reports
  getAttendanceReports: async () => {
    const res = await api.get("/admin/attendance/reports");
    return res.data;
  },

  // Exam Reports -> /api/admin/exams/reports
  getExamReports: async () => {
    const res = await api.get("/admin/exams/reports");
    return res.data;
  },

  // Scholarships -> Canonical: /api/scholarships
  getScholarships: async () => {
    const res = await api.get("/scholarships");
    return res.data;
  },
  getScholarshipById: async (id) => {
    const res = await api.get(`/scholarships/${id}`);
    return res.data;
  },
  createScholarship: async (data) => {
    const res = await api.post("/scholarships", data);
    return res.data;
  },
  updateScholarship: async (data) => {
    const id = data.id;
    const res = await api.put(`/scholarships/${id}`, data);
    return res.data;
  },
  deleteScholarship: async (id) => {
    const res = await api.delete(`/scholarships/${id}`);
    return res.data;
  },
  approveScholarship: async (id) => {
    const res = await api.put(`/complaints/${id}`, { status: "Approved" });
    return res.data;
  },
  rejectScholarship: async (id) => {
    const res = await api.put(`/complaints/${id}`, { status: "Rejected" });
    return res.data;
  },

  // Analytics -> /api/admin/analytics
  getAnalytics: async () => {
    const res = await api.get("/admin/analytics");
    return res.data;
  },

  // Placements -> Canonical: /api/placements
  getPlacements: async () => {
    const res = await api.get("/placements");
    return res.data;
  },
  getPlacementById: async (id) => {
    const res = await api.get(`/placements/${id}`);
    return res.data;
  },
  createPlacement: async (data) => {
    const res = await api.post("/placements", data);
    return res.data;
  },
  updatePlacement: async (id, data) => {
    const res = await api.put(`/placements/${id}`, data);
    return res.data;
  },
  deletePlacement: async (id) => {
    const res = await api.delete(`/placements/${id}`);
    return res.data;
  },

  // Complaints / Grievances -> Canonical: /api/complaints
  getComplaints: async () => {
    const res = await api.get("/complaints");
    return res.data;
  },
  getComplaintById: async (id) => {
    const res = await api.get(`/complaints/${id}`);
    return res.data;
  },
  updateComplaintStatus: async (id, status, response = "") => {
    const res = await api.put(`/complaints/${id}`, { id, status, response });
    return res.data;
  },
  deleteComplaint: async (id) => {
    const res = await api.delete(`/complaints/${id}`);
    return res.data;
  },

  // User Management -> Canonical: /api/users
  getUsers: async () => {
    const res = await api.get("/users");
    return res.data;
  },
  getUserById: async (id) => {
    const res = await api.get(`/users/${id}`);
    return res.data;
  },
  createUser: async (userData) => {
    const res = await api.post("/users", userData);
    return res.data;
  },
  updateUser: async (userData) => {
    const id = userData.id;
    const res = await api.put(`/users/${id}`, userData);
    return res.data;
  },
  deleteUser: async (id) => {
    const res = await api.delete(`/users/${id}`);
    return res.data;
  },
  downloadStudentTemplate: async () => {
    const res = await api.get("/admin/users/student/template", { responseType: "blob" });
    const url = window.URL.createObjectURL(new Blob([res.data], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "student_upload_template.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
  bulkUploadStudents: async (fileOrFormData) => {
    let payload = fileOrFormData;
    let headers = {};
    if (fileOrFormData instanceof File) {
      payload = new FormData();
      payload.append("file", fileOrFormData);
      headers["Content-Type"] = "multipart/form-data";
    }
    const res = await api.post("/admin/users/student/bulk", payload, { headers });
    return res.data;
  }
};
