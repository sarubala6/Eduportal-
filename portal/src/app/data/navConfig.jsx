import {
  Home,
  BookOpen,
  Users,
  BarChart2,
  FileText,
  Calendar,
  Award,
  Briefcase,
  MessageSquare,
  Bot,
  GraduationCap,
  Building,
  TrendingUp,
  UserCheck,
  ClipboardList,
  UserCog,
  AlertCircle,
  Target,
  User,
  BarChart,
  BookMarked,
  PlusCircle
} from "lucide-react";

export const NAV_STUDENT = [
  { id: "student-dashboard", label: "Dashboard", icon: Home },
  { id: "student-timetable", label: "Timetable", icon: Calendar },
  { id: "student-attendance", label: "Attendance", icon: Calendar },
  { id: "student-assignments", label: "Assignments", icon: FileText },
  { id: "student-exams", label: "Exams", icon: BookOpen },
  { id: "student-scholarship", label: "Scholarship", icon: Award },
  { id: "student-internship", label: "Internship", icon: Briefcase },
  { id: "student-placement", label: "Placement", icon: Target },
  { id: "student-grievance", label: "Grievance", icon: MessageSquare },
  { id: "student-ai", label: "AI Assistant", icon: Bot }
];

export const NAV_FACULTY = [
  { id: "faculty-dashboard", label: "Dashboard", icon: Home },
  { id: "faculty-timetable", label: "My Timetable", icon: Calendar },
  { id: "faculty-classes", label: "Classes", icon: BookMarked },
  { id: "faculty-students", label: "Students", icon: Users },
  { id: "faculty-attendance", label: "Attendance", icon: Calendar },
  { id: "faculty-assignments", label: "Assignments", icon: FileText },
  { id: "faculty-exams", label: "Exams", icon: BookOpen },
  { id: "faculty-marks", label: "Marks Entry", icon: ClipboardList },
  { id: "faculty-results", label: "Results", icon: BarChart2 },
  { id: "faculty-analytics", label: "Analytics", icon: TrendingUp }
];

export const NAV_ADMIN = [
  { id: "admin-dashboard", label: "Dashboard", icon: Home },
  { id: "admin-students", label: "Students", icon: GraduationCap },
  { id: "admin-faculty", label: "Faculty", icon: UserCheck },
  { id: "admin-departments", label: "Departments", icon: Building },
  { id: "admin-courses", label: "Courses", icon: BookOpen },
  { id: "admin-timetable", label: "Timetable Management", icon: Calendar },
  { id: "admin-attendance-reports", label: "Attendance Reports", icon: Calendar },
  { id: "admin-exam-reports", label: "Exam Reports", icon: FileText },
  { id: "admin-scholarships", label: "Scholarships", icon: Award },
  { id: "admin-placements", label: "Placements", icon: Briefcase },
  { id: "admin-complaints", label: "Complaints", icon: AlertCircle },
  { id: "admin-analytics", label: "Analytics", icon: BarChart }
];
