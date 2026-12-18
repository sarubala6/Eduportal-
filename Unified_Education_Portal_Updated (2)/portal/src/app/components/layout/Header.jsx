import { useState, useEffect } from "react";
import {
  Bell,
  Settings,
  Search,
  GraduationCap,
  ChevronDown,
  User,
  LogOut
} from "lucide-react";
import { NAVY } from "../../data/mockData.jsx";
import { notificationService } from "../../../api/notificationService.js";

export function Header({ navigate, role }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);

  // Notification State
  const [notifications, setNotifications] = useState([
    { id: 1, title: "Mid-Term Exam Schedule Released", date: "2 hours ago", unread: true },
    { id: 2, title: "Scholarship Deadline Extended to Aug 15", date: "5 hours ago", unread: true }
  ]);

  useEffect(() => {
    let isMounted = true;
    notificationService.getNotifications().then((data) => {
      if (isMounted && Array.isArray(data) && data.length > 0) {
        setNotifications(data);
      }
    });
    return () => { isMounted = false; };
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleOpenNotifications = async () => {
    setNotifOpen((o) => !o);
    setProfileOpen(false);
    if (!notifOpen && unreadCount > 0) {
      try {
        await notificationService.markAllRead();
        setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
      } catch {
        setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
      }
    }
  };

  const handleItemClick = async (notifId) => {
    try {
      await notificationService.markAsRead(notifId);
      setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, unread: false } : n)));
    } catch {
      setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, unread: false } : n)));
    }
    setNotifOpen(false);
    navigate("notification-details");
  };

  // Dynamic user name & email based on session
  const storedEmail = localStorage.getItem("userEmail") || "";
  const storedName = localStorage.getItem("userName");

  let displayName = "User";
  if (storedName) {
    displayName = storedName;
  } else if (storedEmail) {
    const prefix = storedEmail.split("@")[0];
    displayName = prefix
      .split(".")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  } else {
    displayName = role === "student" ? "Arjun Sharma" : role === "faculty" ? "Dr. Sunita Reddy" : "Admin User";
  }

  const dash = role === "student" ? "student-dashboard" : role === "faculty" ? "faculty-dashboard" : "admin-dashboard";

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.notif-dropdown') && !e.target.closest('.profile-dropdown') && !e.target.closest('.search-box')) {
        setNotifOpen(false);
        setProfileOpen(false);
        if (!e.target.closest('.search-box')) { setSearchOpen(false); }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const SEARCH_INDEX_STUDENT = [
    { label: "Dashboard", page: "student-dashboard", cat: "Student" },
    { label: "Attendance", page: "student-attendance", cat: "Student" },
    { label: "Assignments", page: "student-assignments", cat: "Student" },
    { label: "Exams", page: "student-exams", cat: "Student" },
    { label: "Scholarship", page: "student-scholarship", cat: "Student" },
    { label: "Internship", page: "student-internship", cat: "Student" },
    { label: "Placement", page: "student-placement", cat: "Student" },
    { label: "Grievance", page: "student-grievance", cat: "Student" },
    { label: "AI Assistant", page: "student-ai", cat: "Student" },
    { label: "Profile", page: "profile", cat: "Account" },
    { label: "Settings", page: "settings", cat: "Account" },
    { label: "Notifications", page: "notifications", cat: "Account" },
  ];
  const SEARCH_INDEX_FACULTY = [
    { label: "Dashboard", page: "faculty-dashboard", cat: "Faculty" },
    { label: "Classes", page: "faculty-classes", cat: "Faculty" },
    { label: "Students", page: "faculty-students", cat: "Faculty" },
    { label: "Attendance", page: "faculty-attendance", cat: "Faculty" },
    { label: "Assignments", page: "faculty-assignments", cat: "Faculty" },
    { label: "Exams", page: "faculty-exams", cat: "Faculty" },
    { label: "Marks Entry", page: "faculty-marks", cat: "Faculty" },
    { label: "Results", page: "faculty-results", cat: "Faculty" },
    { label: "Analytics", page: "faculty-analytics", cat: "Faculty" },
    { label: "Profile", page: "profile", cat: "Account" },
    { label: "Settings", page: "settings", cat: "Account" },
  ];
  const SEARCH_INDEX_ADMIN = [
    { label: "Dashboard", page: "admin-dashboard", cat: "Admin" },
    { label: "Students", page: "admin-students", cat: "Admin" },
    { label: "Faculty", page: "admin-faculty", cat: "Admin" },
    { label: "Departments", page: "admin-departments", cat: "Admin" },
    { label: "Courses", page: "admin-courses", cat: "Admin" },
    { label: "Attendance Reports", page: "admin-attendance-reports", cat: "Admin" },
    { label: "Exam Reports", page: "admin-exam-reports", cat: "Admin" },
    { label: "Scholarships", page: "admin-scholarships", cat: "Admin" },
    { label: "Placements", page: "admin-placements", cat: "Admin" },
    { label: "Complaints", page: "admin-complaints", cat: "Admin" },
    { label: "Analytics", page: "admin-analytics", cat: "Admin" },
    { label: "User Management", page: "admin-user-management", cat: "Admin" },
    { label: "Profile", page: "profile", cat: "Account" },
    { label: "Settings", page: "settings", cat: "Account" },
  ];
  const searchIndex = role === "faculty" ? SEARCH_INDEX_FACULTY : role === "admin" ? SEARCH_INDEX_ADMIN : SEARCH_INDEX_STUDENT;

  const handleSearch = (q) => {
    setSearchQuery(q);
    if (!q.trim()) { setSearchResults([]); setSearchOpen(false); return; }
    const results = searchIndex.filter(item => item.label.toLowerCase().includes(q.toLowerCase()));
    setSearchResults(results);
    setSearchOpen(true);
  };

  const handleSearchSelect = (page) => {
    navigate(page);
    setSearchQuery("");
    setSearchResults([]);
    setSearchOpen(false);
  };

  const handleLogout = () => {
    localStorage.clear();
    setProfileOpen(false);
    navigate("login");
  };

  return (
    <header className="h-16 flex items-center px-5 gap-4 flex-shrink-0 z-40 relative" style={{ background: NAVY, boxShadow: "0 2px 12px rgba(30,58,138,0.35)" }}>
      {/* Logo */}
      <button onClick={() => navigate(dash)} className="flex items-center gap-2.5 mr-2 group flex-shrink-0">
        <div className="w-8 h-8 rounded-lg bg-white/20 group-hover:bg-white/30 flex items-center justify-center transition-colors">
          <GraduationCap size={17} className="text-white" />
        </div>
        <span className="text-white font-bold text-lg hidden sm:block" style={{ fontFamily: "Lexend, sans-serif" }}>EduPortal</span>
      </button>

      {/* Search */}
      <div className="flex-1 max-w-xs relative search-box">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-300 pointer-events-none" />
          <input type="text" value={searchQuery} onChange={(e) => handleSearch(e.target.value)} onFocus={() => searchResults.length > 0 && setSearchOpen(true)} placeholder="Search…" className="w-full bg-white/10 text-white placeholder-teal-300 rounded-lg pl-9 pr-4 py-2 text-sm outline-none border border-white/20 focus:border-white/50 transition-colors" />
        </div>
        {searchOpen && searchResults.length > 0 && (
          <div className="absolute top-10 left-0 w-full bg-white rounded-xl shadow-2xl border border-slate-200 z-50 overflow-hidden max-h-60 overflow-y-auto">
            {searchResults.map((r, i) => (
              <button key={i} onClick={() => handleSearchSelect(r.page)} className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-slate-700 hover:bg-teal-50 transition-colors text-left border-b border-slate-100 last:border-0">
                <span className="font-medium text-slate-900">{r.label}</span>
                <span className="text-xs text-slate-400 ml-2">{r.cat}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Notifications */}
        <div className="relative notif-dropdown">
          <button onClick={handleOpenNotifications} className="relative w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors">
            <Bell size={17} />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <span className="font-semibold text-slate-900 text-sm" style={{ fontFamily: "Lexend, sans-serif" }}>Notifications</span>
                {unreadCount > 0 ? (
                  <span className="text-xs bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full font-medium">{unreadCount} new</span>
                ) : (
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">All caught up</span>
                )}
              </div>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleItemClick(n.id)}
                  className={`px-4 py-3 border-b border-slate-100 last:border-0 cursor-pointer hover:bg-slate-50 transition-colors ${
                    n.unread ? "bg-teal-50/50" : ""
                  }`}
                >
                  {n.unread && <div className="w-1.5 h-1.5 bg-teal-600 rounded-full mb-1" />}
                  <div className={`text-sm ${n.unread ? "font-semibold text-slate-900" : "text-slate-600"}`}>{n.title}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{n.date || "Just now"}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative profile-dropdown">
          <button onClick={() => { setProfileOpen((o) => !o); setNotifOpen(false); }} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 transition-colors rounded-lg px-3 py-1.5">
            <div className="w-7 h-7 rounded-full bg-white/30 flex items-center justify-center text-white font-bold text-xs">
              {displayName.charAt(0)}
            </div>
            <span className="text-white text-sm font-medium hidden md:block">{displayName}</span>
            <ChevronDown size={13} className="text-teal-200 hidden md:block" />
          </button>
          {profileOpen && (
            <div className="absolute right-0 top-12 w-52 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 py-2 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 mb-1">
                <div className="text-sm font-bold text-slate-900">{displayName}</div>
                <div className="text-xs text-slate-500 mt-0.5 capitalize">{role} Portal</div>
              </div>
              <button onClick={() => { navigate("profile"); setProfileOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors text-left">
                <User size={14} className="text-slate-400" /> My Profile
              </button>
              <button onClick={() => { navigate("settings"); setProfileOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors text-left">
                <Settings size={14} className="text-slate-400" /> Settings
              </button>
              <div className="border-t border-slate-100 mt-1 pt-1">
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors text-left">
                  <LogOut size={14} /> Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
