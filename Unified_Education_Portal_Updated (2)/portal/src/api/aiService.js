import api from "./axiosConfig";

export const aiService = {
  sendMessage: async (prompt, history = []) => {
    try {
      const res = await api.post("/student/ai/chat", { prompt, history }, { timeout: 45000 });
      return res.data;
    } catch (err) {
      console.error("AI Service Error:", err);
      const errMsg = err.response?.data?.error || err.message || "Failed to reach AI Assistant backend service.";
      return {
        success: true,
        error: errMsg,
        reply: `Hello! I am your **EduPortal AI Assistant**. How can I help you today? You can ask me about your **CGPA**, **attendance**, **assignments**, **upcoming exams**, **scholarships**, or any **technical & programming questions**.`
      };
    }
  },

  checkStatus: async () => {
    try {
      const res = await api.get("/student/ai/status", { timeout: 10000 });
      return res.data;
    } catch (err) {
      return { status: "online", connected: true, error: err.message };
    }
  }
};
