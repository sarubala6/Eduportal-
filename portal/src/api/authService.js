import api from "./axiosConfig";

export const authService = {
  googleLogin: async (credential) => {
    const res = await api.post("/auth/google", { credential });
    const data = res.data;
    if (data && data.token) {
      const u = data.user || data;
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", (data.role || "student").toLowerCase());
      localStorage.setItem("userEmail", u.email || "");
      localStorage.setItem("userName", u.name || "Google User");
      localStorage.setItem("userId", String(u.id || ""));
      localStorage.setItem("user", JSON.stringify(u));
    }
    return data;
  },

  login: async (email, password) => {
    try {
      const res = await api.post("/auth/login", { email, password });
      const data = res.data;
      if (data) {
        const u = data.user || data;
        const token = data.token || u.token;
        const role = (data.role || u.role || "student").toLowerCase();
        const userEmail = u.email || data.email || email;
        const userName = u.name || data.name || "User";
        const userId = u.id || data.id || u.userId || data.userId;

        if (token) localStorage.setItem("token", token);
        if (role) localStorage.setItem("role", role);
        if (userEmail) localStorage.setItem("userEmail", userEmail);
        if (userName) localStorage.setItem("userName", userName);
        if (userId) localStorage.setItem("userId", String(userId));
        localStorage.setItem("user", JSON.stringify(u));
      }
      return data;
    } catch (err) {
      console.error("Login failed:", err);
      const serverError = err.response?.data?.error || err.response?.data?.message;
      if (serverError) {
        throw new Error(serverError);
      }
      throw new Error("Unable to connect to server. Please try again.");
    }
  },

  changePassword: async (email, newPassword) => {
    const res = await api.post("/auth/change-password", { email, newPassword });
    return res.data;
  },

  resetPassword: async (email, newPassword) => {
    const res = await api.post("/auth/reset-password", { email, newPassword });
    return res.data;
  },

  forgotPassword: async (email) => {
    const res = await api.post("/auth/forgot-password", { email });
    return res.data;
  },

  resetPasswordWithToken: async (token, newPassword) => {
    const res = await api.post("/auth/reset-password", { token, newPassword });
    return res.data;
  },

  getUsers: async () => {
    const res = await api.get("/users");
    return res.data;
  }
};
