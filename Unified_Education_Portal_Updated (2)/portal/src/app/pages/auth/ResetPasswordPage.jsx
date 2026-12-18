import { useState, useEffect } from "react";
import { GraduationCap, AlertCircle, CheckCircle, Lock } from "lucide-react";
import { NAVY } from "../../data/mockData.jsx";
import { authService } from "../../../api/authService.js";

export function ResetPasswordPage({ navigate, showToast }) {
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tokenParam = urlParams.get("token") || "";
    setToken(tokenParam);
    if (!tokenParam) {
      setError("Missing or invalid password reset token. Please request a new password reset link.");
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!token) {
      setError("Invalid password reset token.");
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      setError("New password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await authService.resetPasswordWithToken(token, newPassword);
      setSuccess("Password updated successfully! Redirecting to login...");
      showToast?.("Password reset clean & successful!");
      setTimeout(() => {
        navigate("login");
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6" style={{ fontFamily: "Inter, sans-serif" }}>
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-8 space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-2" style={{ background: NAVY }}>
            <GraduationCap size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: "Lexend, sans-serif" }}>
            Set New Password
          </h1>
          <p className="text-xs text-slate-500">Please enter your new password below</p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-xs text-rose-700">
            <AlertCircle size={16} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-xs text-emerald-700">
            <CheckCircle size={16} className="flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">New Password</label>
            <div className="relative">
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password (min 6 chars)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10 transition-all text-slate-900 pl-10"
              />
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Confirm New Password</label>
            <div className="relative">
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10 transition-all text-slate-900 pl-10"
              />
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !token}
            className="w-full py-3 px-4 rounded-xl text-white font-semibold text-sm transition-all shadow-sm hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
            style={{ background: NAVY }}
          >
            {loading ? "Updating Password..." : "Update Password →"}
          </button>
        </form>

        <div className="text-center">
          <button onClick={() => navigate("login")} className="text-xs font-semibold text-teal-800 hover:underline">
            Back to Sign In
          </button>
        </div>
      </div>
    </div>
  );
}
