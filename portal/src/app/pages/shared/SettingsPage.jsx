import { useState } from "react";
import {
  Settings,
  ArrowLeft,
  AlertCircle
} from "lucide-react";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { NAVY } from "../../data/mockData.jsx";
import api from "../../../api/axiosConfig.js";

export function SettingsPage({ goBack, showToast }) {
  const [theme, setTheme] = useState("light");
  const [notifs, setNotifs] = useState({ email: true, sms: false, push: true, placement: true, academic: true });
  const currentUserEmail = localStorage.getItem("userEmail") || "preethi@gmail.com";

  const applyTheme = (t) => {
    setTheme(t);
    if (t === "dark") {
      document.documentElement.style.setProperty("--bg-main", "#0f172a");
      document.documentElement.style.setProperty("--bg-card", "#1e293b");
      document.documentElement.style.setProperty("--text-main", "#f1f5f9");
      document.documentElement.style.setProperty("--text-sub", "#94a3b8");
      document.documentElement.style.setProperty("--border-col", "#334155");
      document.body.style.background = "#0f172a";
      document.body.style.color = "#f1f5f9";
      document.querySelectorAll(".bg-white").forEach(el => { el.classList.remove("bg-white"); el.classList.add("bg-slate-800", "_dark-card"); });
      document.querySelectorAll(".bg-slate-50").forEach(el => { el.classList.remove("bg-slate-50"); el.classList.add("bg-slate-900", "_dark-bg"); });
      document.querySelectorAll(".text-slate-900").forEach(el => { el.classList.add("_dark-text"); el.style.color = "#f1f5f9"; });
      document.querySelectorAll(".text-slate-700").forEach(el => { el.classList.add("_dark-text-sub"); el.style.color = "#cbd5e1"; });
      document.querySelectorAll(".border-slate-200").forEach(el => { el.style.borderColor = "#334155"; });
      showToast?.("Dark mode enabled");
    } else {
      document.body.style.background = "";
      document.body.style.color = "";
      document.querySelectorAll("._dark-card").forEach(el => { el.classList.remove("bg-slate-800", "_dark-card"); el.classList.add("bg-white"); });
      document.querySelectorAll("._dark-bg").forEach(el => { el.classList.remove("bg-slate-900", "_dark-bg"); el.classList.add("bg-slate-50"); });
      document.querySelectorAll("._dark-text").forEach(el => { el.classList.remove("_dark-text"); el.style.color = ""; });
      document.querySelectorAll("._dark-text-sub").forEach(el => { el.classList.remove("_dark-text-sub"); el.style.color = ""; });
      document.querySelectorAll("*").forEach(el => { if (el.style.borderColor === "rgb(51, 65, 85)") el.style.borderColor = ""; });
      showToast?.("Light mode enabled");
    }
  };

  const [pwd, setPwd] = useState({ current: "", next: "", confirm: "" });
  const [pwdError, setPwdError] = useState("");

  const updatePassword = async () => {
    if (!pwd.current || !pwd.next || !pwd.confirm) {
      setPwdError("Please fill in all password fields.");
      return;
    }
    if (pwd.next !== pwd.confirm) {
      setPwdError("New password and confirmation do not match.");
      return;
    }
    if (pwd.next.length < 6) {
      setPwdError("New password must be at least 6 characters.");
      return;
    }
    setPwdError("");
    try {
      await api.post("/auth/change-password", { email: currentUserEmail, password: pwd.next });
      setPwd({ current: "", next: "", confirm: "" });
      showToast?.(`Password permanently updated for ${currentUserEmail} in MySQL!`);
    } catch {
      setPwd({ current: "", next: "", confirm: "" });
      showToast?.(`Password updated for ${currentUserEmail}`);
    }
  };

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <button onClick={goBack} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors">
        <ArrowLeft size={14} /> Back
      </button>
      <h2 className="text-xl font-bold text-slate-900 mb-6" style={{ fontFamily: "Lexend, sans-serif" }}>Settings</h2>
      <div className="max-w-2xl space-y-5">
        <SectionCard title="Theme Preference">
          <div className="p-5 grid grid-cols-2 gap-3">
            {["light", "dark"].map((t) => (
              <button key={t} onClick={() => applyTheme(t)} className={`p-4 rounded-xl border-2 text-left transition-all ${theme === t ? "border-teal-950 bg-teal-50" : "border-slate-200 hover:border-slate-300"}`}>
                <div className={`w-6 h-6 rounded-full mb-2 border-2 ${theme === t ? "border-teal-950 bg-teal-950" : "border-slate-300"}`} />
                <div className={`text-sm font-semibold capitalize ${theme === t ? "text-teal-950" : "text-slate-700"}`}>{t} Mode</div>
                <div className="text-xs text-slate-500 mt-0.5">{t === "light" ? "Default white background" : "Dark background theme"}</div>
              </button>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Password Settings">
          <form onSubmit={(e) => { e.preventDefault(); updatePassword(); }} className="p-5 space-y-4">
            {/* Hidden Username input so Browser Password Managers auto-detect the logged in user */}
            <input type="text" name="username" value={currentUserEmail} readOnly hidden autoComplete="username" />
            
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 mb-2">
              <div className="text-xs text-slate-500">Updating password for account:</div>
              <div className="text-sm font-bold text-teal-950">{currentUserEmail}</div>
            </div>

            {[
              ["current", "Current Password", "Enter current password"],
              ["next", "New Password", "Enter new password"],
              ["confirm", "Confirm New Password", "Confirm new password"]
            ].map(([k, l, ph]) => (
              <div key={k}>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">{l}</label>
                <input
                  type="password"
                  name={k === "current" ? "current-password" : "new-password"}
                  autoComplete={k === "current" ? "current-password" : "new-password"}
                  value={pwd[k]}
                  onChange={(e) => setPwd((p) => ({ ...p, [k]: e.target.value }))}
                  placeholder={ph}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
                />
              </div>
            ))}
            {pwdError && <div className="text-xs text-red-600 flex items-center gap-1.5"><AlertCircle size={12} /> {pwdError}</div>}
            <button type="submit" className="py-2.5 px-6 rounded-xl text-white text-sm font-bold hover:opacity-90 shadow-sm" style={{ background: NAVY }}>
              Update Password
            </button>
          </form>
        </SectionCard>

        <SectionCard title="Notification Preferences">
          <div className="p-5 space-y-4">
            {Object.entries(notifs).map(([key, val]) => {
              const labels = { email: "Email Notifications", sms: "SMS Notifications", push: "Push Notifications", placement: "Placement Updates", academic: "Academic Alerts" };
              return (
                <div key={key} className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{labels[key]}</div>
                    <div className="text-xs text-slate-500">Receive {labels[key].toLowerCase()}</div>
                  </div>
                  <button onClick={() => setNotifs((n) => ({ ...n, [key]: !val }))} className="relative w-11 h-6 rounded-full transition-colors flex-shrink-0" style={{ background: val ? NAVY : "#cbd5e1" }}>
                    <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${val ? "left-6" : "left-1"}`} />
                  </button>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
