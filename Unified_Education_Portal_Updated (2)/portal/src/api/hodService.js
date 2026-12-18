import api from "./axiosConfig";

export const hodService = {
  // Department Faculty Overview
  getFaculty: async () => {
    const res = await api.get("/hod/faculty");
    return res.data;
  },

  // Department Student Overview
  getStudents: async () => {
    const res = await api.get("/hod/students");
    return res.data;
  },

  // HOD Assigned Classes
  getClasses: async () => {
    const res = await api.get("/hod/classes");
    return res.data;
  },

  // Assign Class / Timetable to Faculty
  assignClass: async (data) => {
    const res = await api.post("/hod/assign-class", data);
    return res.data;
  },

  // Delete Assigned Class
  deleteClass: async (id) => {
    const res = await api.delete(`/hod/classes/${id}`);
    return res.data;
  }
};
