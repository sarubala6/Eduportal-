import { useState, useEffect } from "react";
import { studentService } from "../api/studentService";

export function useStudentDashboard() {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [upcomingExams, setUpcomingExams] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [profData, statsData, examsData, notifData] = await Promise.all([
        studentService.getProfile(),
        studentService.getDashboardStats(),
        studentService.getUpcomingExams(5),
        studentService.getNotifications(true)
      ]);
      setProfile(profData);
      setStats(statsData);
      setUpcomingExams(Array.isArray(examsData) ? examsData : []);
      setNotifications(
        Array.isArray(notifData)
          ? notifData
          : Array.isArray(notifData?.notifications)
          ? notifData.notifications
          : []
      );
    } catch (err) {
      setError(err.message || "Failed to load student dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return { profile, stats, upcomingExams, notifications, loading, error, refetch: fetchDashboardData };
}
