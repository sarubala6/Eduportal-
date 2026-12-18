import { useState, useEffect } from "react";
import {
  GraduationCap,
  AlertCircle,
  Eye,
  EyeOff
} from "lucide-react";
import { NAVY } from "../../data/mockData.jsx";
import { detectRoleFromEmail } from "../../utils/detectRoleFromEmail.jsx";
import { authService } from "../../../api/authService.js";

export function LoginPage({ navigate, onLogin, setRole, showToast }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [readOnly, setReadOnly] = useState(true);

  useEffect(() => {
    setEmail("");
    setPassword("");
  }, []);

  const handleGoogleCredentialResponse = async (googleResponse) => {
    setError("");
    setLoading(true);
    try {
      const res = await authService.googleLogin(googleResponse.credential);
      const activeRole = (res.user?.role || res.role || "student").toLowerCase();

      if (typeof onLogin === "function") {
        onLogin(activeRole);
      } else if (typeof setRole === "function") {
        setRole(activeRole);
        const dashPage = activeRole === "student" ? "student-dashboard" : activeRole === "faculty" ? "faculty-dashboard" : "admin-dashboard";
        navigate(dashPage);
      } else {
        const dashPage = activeRole === "student" ? "student-dashboard" : activeRole === "faculty" ? "faculty-dashboard" : "admin-dashboard";
        navigate(dashPage);
      }
    } catch (err) {
      console.error("Google Sign In failed:", err);
      const errMsg = err.response?.data?.error || err.message || "Invalid Google account. Please sign in with a valid Google account.";
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (window.google?.accounts?.id) {
      try {
        window.google.accounts.id.initialize({
          client_id: "1082937402941-eduportal.apps.googleusercontent.com",
          callback: handleGoogleCredentialResponse
        });
        const googleBtnElem = document.getElementById("googleSignInBtn");
        if (googleBtnElem) {
          window.google.accounts.id.renderButton(googleBtnElem, {
            theme: "outline",
            size: "large",
            width: "100%",
            text: "continue_with"
          });
        }
      } catch (e) {
        console.warn("Google Sign-In init note:", e);
      }
    }
  }, []);

  const handleLoginSubmit = async (e) => {
    if (e) e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!cleanEmail || !cleanPass) {
      setError("Please enter both email address and password.");
      return;
    }

    setLoading(true);

    try {
      const res = await authService.login(cleanEmail, cleanPass);
      const activeRole = (res.user?.role || res.role || detectRoleFromEmail(cleanEmail) || "student").toLowerCase();

      if (typeof onLogin === "function") {
        onLogin(activeRole);
      } else if (typeof setRole === "function") {
        setRole(activeRole);
        const dashPage = activeRole === "student" ? "student-dashboard" : activeRole === "faculty" ? "faculty-dashboard" : "admin-dashboard";
        navigate(dashPage);
      } else {
        const dashPage = activeRole === "student" ? "student-dashboard" : activeRole === "faculty" ? "faculty-dashboard" : "admin-dashboard";
        navigate(dashPage);
      }
    } catch (err) {
      console.error("Login failed:", err);
      const errMsg = err.response?.data?.error || err.response?.data?.message || err.message || "Unable to connect to server. Please try again.";
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex relative" style={{ fontFamily: "Inter, sans-serif" }}>
      {/* Left branding */}
      <div className="hidden lg:flex flex-col w-5/12 relative overflow-hidden flex-shrink-0" style={{ background: NAVY }}>
        <img
          src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=900&h=1200&fit=crop&auto=format"
          alt="Campus"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="relative z-10 flex flex-col h-full p-14">
          <div className="flex items-center gap-3 mb-auto">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <GraduationCap className="text-white" size={24} />
            </div>
            <div>
              <div className="text-white font-bold text-xl tracking-tight" style={{ fontFamily: "Lexend, sans-serif" }}>
                EduPortal
              </div>
              <div className="text-teal-300 text-xs font-medium">Unified Education Platform</div>
            </div>
          </div>
          <div className="my-auto">
            <h2 className="text-white text-3xl font-extrabold mb-4 leading-tight" style={{ fontFamily: "Lexend, sans-serif" }}>
              Empowering Education Through Technology
            </h2>
            <p className="text-teal-100 text-sm leading-relaxed max-w-md">
              A unified platform connecting students, faculty, HODs, and administrators for a seamless academic experience.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-8 border-t border-white/10">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10">
              <div className="text-white font-bold text-2xl" style={{ fontFamily: "Lexend, sans-serif" }}>12,500+</div>
              <div className="text-teal-200 text-xs font-medium">Students</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10">
              <div className="text-white font-bold text-2xl" style={{ fontFamily: "Lexend, sans-serif" }}>850+</div>
              <div className="text-teal-200 text-xs font-medium">Faculty</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10">
              <div className="text-white font-bold text-2xl" style={{ fontFamily: "Lexend, sans-serif" }}>95%</div>
              <div className="text-teal-200 text-xs font-medium">Placement</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10">
              <div className="text-white font-bold text-2xl" style={{ fontFamily: "Lexend, sans-serif" }}>25+</div>
              <div className="text-teal-200 text-xs font-medium">Departments</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-white">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: "Lexend, sans-serif" }}>
              Welcome Back
            </h1>
            <p className="text-xs text-slate-500 mb-2">Sign in to access your portal</p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-xs text-rose-700">
              <AlertCircle size={16} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4" autoComplete="off">
            {/* Hidden decoy inputs to block browser autofill */}
            <input type="text" name="fake_email_autofill" style={{ display: "none" }} tabIndex={-1} autoComplete="off" />
            <input type="password" name="fake_password_autofill" style={{ display: "none" }} tabIndex={-1} autoComplete="off" />

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
              <input
                type="email"
                name="edu_login_email"
                autoComplete="new-password"
                readOnly={readOnly}
                onFocus={() => setReadOnly(false)}
                onMouseDown={() => setReadOnly(false)}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10 transition-all text-slate-900 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="edu_login_password"
                  autoComplete="new-password"
                  readOnly={readOnly}
                  onFocus={() => setReadOnly(false)}
                  onMouseDown={() => setReadOnly(false)}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10 transition-all text-slate-900 pr-10 bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-slate-600">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded border-slate-300 text-teal-800 focus:ring-teal-500"
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => navigate("forgot-password")}
                className="text-teal-800 font-semibold hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl text-white font-semibold text-sm transition-all shadow-sm hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
              style={{ background: NAVY }}
            >
              {loading ? "Signing In..." : "Sign In →"}
            </button>
          </form>


        </div>
      </div>
    </div>
  );
}
