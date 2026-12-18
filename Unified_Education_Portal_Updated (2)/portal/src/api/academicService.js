import api from "./axiosConfig";

export const academicService = {
  // Departments -> /api/departments
  getDepartments: async () => {
    const res = await api.get("/departments");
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

  // Courses -> /api/courses
  getCourses: async () => {
    const res = await api.get("/courses");
    return res.data;
  },
  createCourse: async (data) => {
    const res = await api.post("/courses", data);
    return res.data;
  },
  updateCourse: async (data) => {
    const id = data.id || data.code;
    const res = await api.put(`/courses/${id}`, data);
    return res.data;
  },
  deleteCourse: async (id) => {
    const res = await api.delete(`/courses/${id}`);
    return res.data;
  },

  // Scholarships -> /api/scholarships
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
  applyScholarship: async (scholarshipId, applicationData) => {
    const cleanId = String(scholarshipId).replace(/^SCH-/, "");
    const res = await api.post(`/scholarships/${cleanId}/apply`, applicationData);
    return res.data;
  },

  // Internships -> /api/academic/internships
  getInternships: async () => {
    const res = await api.get("/academic/internships");
    return res.data;
  },
  getInternshipById: async (id) => {
    const cleanId = String(id).replace(/^INT-/, "");
    const res = await api.get(`/academic/internships/${cleanId}`);
    return res.data;
  },
  applyInternship: async (internshipId, applicationData) => {
    const cleanId = String(internshipId).replace(/^INT-/, "");
    const res = await api.post(`/academic/internships/${cleanId}/apply`, applicationData);
    return res.data;
  },

  // Placements -> /api/placements
  getPlacements: async () => {
    const res = await api.get("/placements");
    return res.data;
  },
  getPlacementById: async (id) => {
    const cleanId = String(id).replace(/^PLT-/, "");
    const res = await api.get(`/placements/${cleanId}`);
    return res.data;
  },
  applyPlacement: async (placementId, applicationData) => {
    const cleanId = String(placementId).replace(/^PLT-/, "");
    const res = await api.post(`/placements/${cleanId}/apply`, applicationData);
    return res.data;
  },

  // Applications
  getApplications: async (type) => {
    const url = type ? `/applications?type=${type}` : "/applications";
    const res = await api.get(url);
    return res.data;
  },

  // Complaints / Grievances -> /api/complaints
  getStudentComplaints: async () => {
    const res = await api.get("/complaints");
    return res.data;
  },
  submitComplaint: async (data) => {
    const res = await api.post("/complaints", data);
    return res.data;
  },
  getAdminComplaints: async () => {
    const res = await api.get("/complaints");
    return res.data;
  },
  updateComplaint: async (id, status, response = "") => {
    const res = await api.put(`/complaints/${id}`, { status, response });
    return res.data;
  },

  // Notifications -> /api/academic/notifications
  getNotifications: async () => {
    const res = await api.get("/academic/notifications");
    return res.data;
  },
  getUnreadCount: async () => {
    const res = await api.get("/academic/notifications");
    const list = Array.isArray(res.data) ? res.data : [];
    return { unreadCount: list.filter(n => !n.isRead).length };
  },
  markRead: async () => {
    return { success: true };
  },
  markAllRead: async () => {
    return { success: true };
  }
};
