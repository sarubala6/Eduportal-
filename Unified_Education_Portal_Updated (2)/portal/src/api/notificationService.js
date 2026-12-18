import api from "./axiosConfig";

export const notificationService = {
  getNotifications: async () => {
    const res = await api.get("/academic/notifications");
    return res.data;
  },

  markAsRead: async (id) => {
    const res = await api.patch(`/academic/notifications/${id}/read`);
    return res.data;
  },

  markAllRead: async () => {
    const res = await api.patch("/academic/notifications/mark-all-read");
    return res.data;
  }
};
