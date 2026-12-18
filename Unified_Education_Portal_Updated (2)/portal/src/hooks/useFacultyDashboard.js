import { useState, useEffect } from "react";
import { facultyService } from "../api/facultyService";

export function useFacultyDashboard() {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [todayClasses, setTodayClasses] = useState([]);
  const [quickActionCounts, setQuickActionCounts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [profData, statsData, classesData, countsData] = await Promise.all([
        facultyService.getProfile(),
        facultyService.getDashboardStats(),
        facultyService.getTodayClasses(),
        facultyService.getQuickActionCounts()
      ]);
      setProfile(profData);
      setStats(statsData);
      setTodayClasses(classesData);
      setQuickActionCounts(countsData);
    } catch (err) {
      setError(err.message || "Failed to load faculty dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return { profile, stats, todayClasses, quickActionCounts, loading, error, refetch: fetchDashboardData };
}
