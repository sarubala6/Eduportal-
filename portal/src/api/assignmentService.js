import api from "./axiosConfig";

export const assignmentService = {
  // Student assignments -> GET /api/student/assignments
  getStudentAssignments: async () => {
    const res = await api.get("/student/assignments");
    return res.data;
  },

  // Canonical assignments CRUD
  getAssignments: async () => {
    const res = await api.get("/assignments");
    return res.data;
  },

  getAssignmentById: async (id) => {
    const res = await api.get(`/assignments/${id}`);
    return res.data;
  },

  createAssignment: async (data) => {
    const res = await api.post("/assignments", data);
    return res.data;
  },

  updateAssignment: async (id, data) => {
    const res = await api.put(`/assignments/${id}`, data);
    return res.data;
  },

  deleteAssignment: async (id) => {
    const res = await api.delete(`/assignments/${id}`);
    return res.data;
  },

  // Real Multi-part / Binary Submission: POST /api/assignments/:id/submissions
  submitAssignmentFile: async (assignmentId, fileOrFormData) => {
    if (fileOrFormData instanceof FormData) {
      const res = await api.post(`/assignments/${assignmentId}/submissions`, fileOrFormData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return res.data;
    } else {
      const formData = new FormData();
      formData.append("file", fileOrFormData);
      formData.append("assignmentId", assignmentId);
      const res = await api.post(`/assignments/${assignmentId}/submissions`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return res.data;
    }
  },

  // Submit Assignment wrapper
  submitAssignment: async (id, fileOrName) => {
    if (fileOrName instanceof File || fileOrName instanceof Blob) {
      return assignmentService.submitAssignmentFile(id, fileOrName);
    }
    if (fileOrName instanceof FormData) {
      const res = await api.post(`/assignments/${id}/submissions`, fileOrName, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return res.data;
    }
    // Fallback if fileName string is passed
    const res = await api.post(`/student/assignments/${id}/submit`, { fileName: fileOrName, fileUrl: fileOrName });
    return res.data;
  },

  // Faculty grading
  gradeAssignment: async (id, marks) => {
    const res = await api.put(`/faculty/assignments/${id}/grade`, { marks });
    return res.data;
  },

  // Download / View submission file URL
  getSubmissionFileUrl: (assignmentId) => {
    return `/api/student/assignments/${assignmentId}/file`;
  },

  // Faculty Submission Tracker & Review
  getSubmissions: async (assignmentId) => {
    const res = await api.get(`/assignments/${assignmentId}/submissions`);
    return res.data;
  },

  // Faculty Grading endpoint: PATCH /api/submissions/:id
  saveGrade: async (subId, payload) => {
    const res = await api.patch(`/submissions/${subId}`, payload);
    return res.data;
  },

  // Send Reminder to Pending Student
  remindStudent: async (assignmentId, studentId) => {
    const res = await api.post(`/assignments/${assignmentId}/remind`, { studentId });
    return res.data;
  },

  // Get Assignment Analytics
  getAnalytics: async (assignmentId) => {
    const res = await api.get(`/assignments/${assignmentId}/analytics`);
    return res.data;
  }
};
