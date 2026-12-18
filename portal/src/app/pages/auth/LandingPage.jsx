import {
  BookOpen,
  CheckCircle,
  Calendar,
  Award,
  Briefcase,
  MessageSquare,
  Bot,
  GraduationCap,
  Mail,
  Phone,
  MapPin,
  Star
} from "lucide-react";
import { NAVY } from "../../data/mockData.jsx";

export function LandingPage({ navigate: navigateProp, onNavigate }) {
  const navigate = navigateProp || onNavigate;
  return <div className="min-h-screen bg-white" style={{ fontFamily: "Inter, sans-serif" }}>
      {
    /* Top Navigation */
  }
      <nav className="h-16 bg-white border-b border-slate-200 sticky top-0 z-50 flex items-center px-8 gap-8" style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: NAVY }}>
            <GraduationCap size={19} className="text-white" />
          </div>
          <span className="font-bold text-xl text-teal-950" style={{ fontFamily: "Lexend, sans-serif" }}>EduPortal</span>
        </div>
        <div className="flex items-center gap-7 ml-6">
          {["About", "Features", "Contact"].map((l) => <a key={l} href="#" className="text-sm font-medium text-slate-600 hover:text-teal-950 transition-colors">{l}</a>)}
        </div>
        <div className="ml-auto">
          <button onClick={() => navigate("login")} className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity" style={{ background: NAVY }}>Login</button>
        </div>
      </nav>

      {
    /* Hero */
  }
      <section className="relative min-h-[620px] flex items-center bg-blue-950 overflow-hidden">
        <img src="https://images.unsplash.com/photo-1562774053-701939374585?w=1920&h=800&fit=crop&auto=format" alt="University campus" className="absolute inset-0 w-full h-full object-cover opacity-20" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(120deg,rgba(15,76,76,0.97) 0%,rgba(15,76,76,0.78) 60%,rgba(15,76,76,0.35) 100%)" }} />
        <div className="relative z-10 px-14 py-24 max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-white/15 rounded-full px-4 py-1.5 text-white text-xs font-medium mb-6 border border-white/25">
            <Star size={11} /> Top Ranked University Portal — 2026
          </div>
          <h1 className="text-5xl font-bold text-white mb-5 leading-tight" style={{ fontFamily: "Lexend, sans-serif" }}>
            Unified Education<br />Management Portal
          </h1>
          <p className="text-teal-200 text-lg mb-9 leading-relaxed max-w-xl">
            A comprehensive academic platform connecting students, faculty, and administrators. Attendance, exams, placements, AI assistance — all in one secure portal.
          </p>
          <div className="flex items-center gap-4">
            <button onClick={() => navigate("login")} className="px-8 py-3.5 bg-white text-teal-950 font-bold rounded-xl hover:bg-teal-50 transition-colors text-sm">Get Started →</button>
            <button className="px-8 py-3.5 border border-white/40 text-white font-semibold rounded-xl hover:bg-white/10 transition-colors text-sm">Learn More</button>
          </div>
        </div>
      </section>

      {
    /* Stats Banner */
  }
      <section className="py-12" style={{ background: NAVY }}>
        <div className="max-w-5xl mx-auto px-8 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
    { v: "12,500+", l: "Students Enrolled" },
    { v: "850+", l: "Faculty Members" },
    { v: "95%", l: "Placement Rate" },
    { v: "\u20B924 LPA", l: "Average Package" }
  ].map((s) => <div key={s.l} className="text-center">
              <div className="text-4xl font-bold text-white mb-1" style={{ fontFamily: "Lexend, sans-serif" }}>{s.v}</div>
              <div className="text-teal-300 text-sm">{s.l}</div>
            </div>)}
        </div>
      </section>

      {
    /* Why Choose */
  }
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-slate-900 mb-3" style={{ fontFamily: "Lexend, sans-serif" }}>Why Choose EduPortal</h2>
            <p className="text-slate-500">A complete ecosystem for managing every aspect of university life</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
    { icon: BookOpen, title: "Academic Management", desc: "Assignments, exams, grades, and academic records centralized in one secure system for seamless access." },
    { icon: Briefcase, title: "Placement & Careers", desc: "Connect with top recruiters, track placement drives, and manage applications and resumes efficiently." },
    { icon: Award, title: "Scholarship Tracking", desc: "Discover and apply for scholarships. Track status and receive deadline notifications automatically." },
    { icon: Calendar, title: "Attendance System", desc: "Subject-wise attendance tracking with monthly breakdowns, alerts, and compliance monitoring." },
    { icon: Bot, title: "AI Assistant", desc: "Get instant answers to academic queries with our intelligent AI assistant available 24/7." },
    { icon: MessageSquare, title: "Grievance Management", desc: "Submit complaints with transparent status updates and priority-based resolution workflow." }
  ].map((c) => <div key={c.title} className="bg-slate-50 rounded-2xl p-6 border border-slate-200 hover:border-teal-200 hover:shadow-md transition-all group">
                <div className="w-12 h-12 rounded-xl bg-teal-50 group-hover:bg-teal-100 flex items-center justify-center mb-4 transition-colors">
                  <c.icon size={22} className="text-teal-950" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2 text-sm" style={{ fontFamily: "Lexend, sans-serif" }}>{c.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{c.desc}</p>
              </div>)}
          </div>
        </div>
      </section>

      {
    /* Campus */
  }
      <section className="py-16 bg-slate-50">
        <div className="max-w-6xl mx-auto px-8 grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-4" style={{ fontFamily: "Lexend, sans-serif" }}>World-Class Campus Facilities</h2>
            <p className="text-slate-500 mb-7 leading-relaxed">State-of-the-art infrastructure with cutting-edge labs, a vast digital library, modern smart classrooms, and industry-standard facilities — all designed to fuel academic excellence.</p>
            {[
    "Modern Computer Labs with AI workstations",
    "Central Library with 1 lakh+ digital resources",
    "Industry-sponsored Research & Innovation Centers",
    "Sports Complex, Cultural Hub & Wellness Center"
  ].map((item) => <div key={item} className="flex items-center gap-3 mb-3">
                <CheckCircle size={16} className="text-teal-950 flex-shrink-0" />
                <span className="text-slate-700 text-sm">{item}</span>
              </div>)}
            <button onClick={() => navigate("login")} className="mt-7 px-6 py-3 rounded-xl text-white font-semibold text-sm hover:opacity-90 transition-opacity" style={{ background: NAVY }}>
              Explore Portal →
            </button>
          </div>
          <div className="rounded-3xl overflow-hidden shadow-xl">
            <img src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=520&fit=crop&auto=format" alt="Modern university building" className="w-full h-80 object-cover" />
          </div>
        </div>
      </section>

      {
    /* Footer */
  }
      <footer style={{ background: NAVY }} className="py-14">
        <div className="max-w-6xl mx-auto px-8">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <GraduationCap size={19} className="text-white" />
            </div>
            <span className="font-bold text-xl text-white" style={{ fontFamily: "Lexend, sans-serif" }}>EduPortal</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
            <div>
              <h4 className="font-semibold text-white mb-5 text-sm" style={{ fontFamily: "Lexend, sans-serif" }}>Quick Links</h4>
              {["About Us", "Admissions", "Academics", "Research", "Placements"].map((l) => <div key={l} className="text-teal-300 text-sm mb-2.5 hover:text-white cursor-pointer transition-colors">{l}</div>)}
            </div>
            <div>
              <h4 className="font-semibold text-white mb-5 text-sm" style={{ fontFamily: "Lexend, sans-serif" }}>Contact Us</h4>
              <div className="flex items-center gap-2 text-teal-300 text-sm mb-3"><Mail size={13} /> support@eduportal.edu.in</div>
              <div className="flex items-center gap-2 text-teal-300 text-sm mb-3"><Phone size={13} /> +91 44 2345 6789</div>
              <div className="flex items-center gap-2 text-teal-300 text-sm"><MapPin size={13} /> Chennai, Tamil Nadu — 600 001</div>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-5 text-sm" style={{ fontFamily: "Lexend, sans-serif" }}>Portals</h4>
              {["Student Portal", "Faculty Portal", "Admin Portal"].map((p) => <div key={p} onClick={() => navigate("login")} className="text-teal-300 text-sm mb-2.5 hover:text-white cursor-pointer transition-colors">{p}</div>)}
            </div>
          </div>
          <div className="border-t border-white/10 pt-6 text-center text-teal-400 text-xs">
            © 2026 EduPortal. All rights reserved. | Academic Year 2025–2026
          </div>
        </div>
      </footer>
    </div>;
}
