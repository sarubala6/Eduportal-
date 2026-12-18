import { useState, useEffect, useRef } from "react";
import { ArrowLeft, Mail, Lock, Eye, EyeOff, CheckCircle, Shield, RefreshCw, Loader2 } from "lucide-react";
import api from "../../../api/axiosConfig";
import { NAVY as mockNavy } from "../../data/mockData.jsx";

const NAVY = mockNavy || "#0F2C4B";

// Helper: Mask Email Address (e.g. preethisasikumar28@gmail.com -> pr****8@gmail.com)
function maskEmailAddress(emailStr) {
  if (!emailStr || !emailStr.includes("@")) return emailStr || "";
  const parts = emailStr.split("@");
  const name = parts[0];
  const domain = parts[1];
  if (name.length <= 3) {
    return `${name[0]}****@${domain}`;
  }
  const firstTwo = name.slice(0, 2);
  const lastOne = name.slice(-1);
  return `${firstTwo}****${lastOne}@${domain}`;
}

export function ForgotPassword({ navigate }) {
  // Step state: 1 (Email), 2 (OTP), 3 (New Password)
  const [step, setStep] = useState(1);

  // Form State
  const [email, setEmail] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [resetToken, setResetToken] = useState("");

  // Step 2 OTP State
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [shake, setShake] = useState(false);
  const inputRefs = [useRef(null), useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)];

  // Step 3 Password State
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Alert & Loading States
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);

  // Timers
  const [countdown, setCountdown] = useState(60);
  const [redirectCountdown, setRedirectCountdown] = useState(3);

  // Step 2 OTP 60s Resend Timer
  useEffect(() => {
    let timer;
    if (step === 2 && countdown > 0) {
      timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  // Step 3 Auto-Redirect Countdown
  useEffect(() => {
    let timer;
    if (step === 3 && successMsg && redirectCountdown > 0) {
      timer = setInterval(() => setRedirectCountdown((c) => c - 1), 1000);
    } else if (step === 3 && successMsg && redirectCountdown === 0) {
      navigate("login");
    }
    return () => clearInterval(timer);
  }, [step, successMsg, redirectCountdown, navigate]);

  // Format 60s timer as 0:SS
  const formatTimer = (sec) => {
    const s = sec < 10 ? `0${sec}` : sec;
    return `0:${s}`;
  };

  // API Call helper (tries 8081 directly, falls back to axiosConfig)
  const callAuthApi = async (endpoint, body) => {
    const relativePath = endpoint.startsWith("/api") ? endpoint.replace(/^\/api/, "") : endpoint;
    const fullApiPath = endpoint.startsWith("/api") ? endpoint : `/api${endpoint}`;

    try {
      const res = await api.post(relativePath, body);
      return res.data;
    } catch (err) {
      // Fallback try port 8081 directly
      try {
        const directRes = await fetch(`http://localhost:8081${fullApiPath}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        });
        const data = await directRes.json();
        if (!directRes.ok) {
          throw new Error(data.message || data.error || "API call failed");
        }
        return data;
      } catch (e) {
        throw err;
      }
    }
  };

  // =============================================================
  // STEP 1 — Send OTP Handler
  // =============================================================
  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setErrorMsg("Please enter your registered email address.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const data = await callAuthApi("/api/auth/forgot-password", { email: cleanEmail });
      const masked = data.maskedEmail || maskEmailAddress(cleanEmail);
      setMaskedEmail(masked);
      if (data.previewUrl) setPreviewUrl(data.previewUrl);

      setSuccessMsg(`OTP sent to ${masked}`);
      setCountdown(60);
      setOtpDigits(["", "", "", "", "", ""]);

      // Auto switch to Step 2 after 1 second
      setTimeout(() => {
        setStep(2);
      }, 1000);
    } catch (err) {
      console.error("Send OTP error:", err);
      const msg = err.response?.data?.message || err.response?.data?.error || err.message || "This email is not registered in EduPortal";
      setErrorMsg(msg.includes("registered") ? "This email is not registered in EduPortal" : msg);
    } finally {
      setLoading(false);
    }
  };

  // =============================================================
  // STEP 2 — OTP Inputs, Auto-Focus, Backspace & Paste Support
  // =============================================================
  const handleDigitChange = (index, value) => {
    const char = value.replace(/\D/g, "").slice(-1);
    const updated = [...otpDigits];
    updated[index] = char;
    setOtpDigits(updated);
    setErrorMsg("");

    // Auto-focus next box
    if (char && index < 5) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleDigitKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handleDigitPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length > 0) {
      const digitsArr = pasted.split("");
      const updated = ["", "", "", "", "", ""];
      digitsArr.forEach((d, idx) => {
        if (idx < 6) updated[idx] = d;
      });
      setOtpDigits(updated);
      setErrorMsg("");
      const focusIndex = Math.min(digitsArr.length, 5);
      inputRefs[focusIndex].current?.focus();
    }
  };

  // Step 2 — Verify OTP Handler
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const fullOtp = otpDigits.join("");
    if (fullOtp.length < 6) {
      setErrorMsg("Please enter all 6 digits of the OTP code.");
      triggerShake();
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const data = await callAuthApi("/api/auth/verify-otp", {
        email: email.trim().toLowerCase(),
        otp: fullOtp
      });

      const token = data.resetToken || data.token || "UUID_RESET_TOKEN";
      setResetToken(token);
      setSuccessMsg("");
      setErrorMsg("");
      setStep(3);
    } catch (err) {
      console.error("Verify OTP error:", err);
      const msg = err.response?.data?.message || err.response?.data?.error || err.message || "Incorrect OTP.";
      setErrorMsg(msg);
      triggerShake();

      // Auto revert to Step 1 if max attempts reached
      if (msg.includes("Too many") || msg.includes("expired")) {
        setTimeout(() => {
          setStep(1);
          setOtpDigits(["", "", "", "", "", ""]);
        }, 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  // =============================================================
  // STEP 3 — Password Strength Evaluator (Exact Spec)
  // =============================================================
  const getPasswordStrength = (pass) => {
    if (!pass) return { label: "", color: "bg-slate-200", pct: "0%", status: "none" };
    
    const hasNumber = /\d/.test(pass);
    const hasSpecial = /[^A-Za-z0-9]/.test(pass);

    if (pass.length < 6) {
      return { label: "Weak", color: "bg-rose-500", pct: "33%", status: "weak" };
    }
    if (pass.length >= 8 && hasNumber && hasSpecial) {
      return { label: "Strong", color: "bg-emerald-500", pct: "100%", status: "strong" };
    }
    if (pass.length >= 6 && hasNumber) {
      return { label: "Medium", color: "bg-amber-500", pct: "66%", status: "medium" };
    }
    return { label: "Weak", color: "bg-rose-500", pct: "33%", status: "weak" };
  };

  const strength = getPasswordStrength(newPassword);
  const isMatch = confirmPassword.length > 0 && newPassword === confirmPassword;
  const isMismatch = confirmPassword.length > 0 && newPassword !== confirmPassword;
  const isSubmitDisabled = loading || isMismatch || strength.status === "weak" || !newPassword || !confirmPassword;

  // Step 3 — Reset Password Handler
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("Passwords do not match");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      await callAuthApi("/api/auth/reset-password", {
        email: email.trim().toLowerCase(),
        resetToken: resetToken,
        newPassword: newPassword.trim()
      });

      setSuccessMsg("Password Reset Successfully!");
      setRedirectCountdown(3);
    } catch (err) {
      console.error("Reset password error:", err);
      const msg = err.response?.data?.message || err.response?.data?.error || err.message || "Failed to reset password.";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4" style={{ fontFamily: "Inter, sans-serif" }}>
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-8px); }
          40%, 80% { transform: translateX(8px); }
        }
        .animate-shake { animation: shake 0.4s ease-in-out; }
      `}</style>

      <div className="w-full max-w-md bg-white rounded-xl shadow-xl border border-slate-200/80 p-8 transition-all">
        
        {/* Top "Back to Login" Link */}
        {step < 3 && !successMsg && (
          <button
            onClick={() => navigate("login")}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 mb-6 transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} /> Back to Login
          </button>
        )}

        {/* Global Error Alert */}
        {errorMsg && (
          <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700 flex items-center gap-2 animate-in fade-in duration-200">
            <Lock size={15} className="shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1 — Enter Email */}
        {step === 1 && (
          <form onSubmit={handleSendOtp} className="space-y-5">
            <div className="w-12 h-12 rounded-xl text-white flex items-center justify-center mb-1 shadow-sm" style={{ background: NAVY }}>
              <Lock size={22} />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight" style={{ fontFamily: "Lexend, sans-serif" }}>
                Reset Password
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                Enter your registered email
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Enter your registered institutional email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErrorMsg(""); }}
                  placeholder="e.g. sarubala@kce.ac.in"
                  className="w-full border border-slate-300 rounded-xl pl-10 pr-4 py-3 text-xs font-semibold outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 bg-white text-slate-900"
                />
              </div>
            </div>

            {/* Step 1 Green Success Banner */}
            {successMsg && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 flex items-center gap-2 animate-in fade-in duration-200">
                <CheckCircle size={16} className="shrink-0 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 text-white font-bold text-xs rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 hover:opacity-90"
              style={{ background: NAVY }}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                "Send OTP →"
              )}
            </button>
          </form>
        )}

        {/* STEP 2 — Enter OTP */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            {/* Green Banner at Top with Masked Email */}
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 flex items-center gap-2 animate-in fade-in duration-200">
              <CheckCircle size={16} className="shrink-0 text-emerald-600" />
              <span>OTP sent to <strong>{maskedEmail}</strong></span>
            </div>

            {/* Yellow Info Box */}
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs flex items-center justify-between">
              <span className="font-semibold text-amber-900">Email Dispatched! Check mailbox:</span>
              <a
                href={previewUrl || "https://mail.google.com"}
                target="_blank"
                rel="noreferrer"
                className="font-bold text-teal-800 hover:underline flex items-center gap-1"
              >
                Open Inbox ↗
              </a>
            </div>

            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center mb-1">
              <Shield size={22} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight" style={{ fontFamily: "Lexend, sans-serif" }}>
                Enter Verification Code
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-1">
                Enter the 6-digit OTP code sent to your email
              </p>
            </div>

            {/* 6 Individual Digit Input Boxes (Width 44px, Height 52px) */}
            <div className={shake ? "animate-shake" : ""}>
              <div className="flex items-center justify-between gap-1.5 py-1">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={inputRefs[idx]}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                    onPaste={handleDigitPaste}
                    style={{ width: "44px", height: "52px" }}
                    className="border border-slate-300 text-center text-xl font-bold rounded-lg outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 bg-white text-slate-900"
                  />
                ))}
              </div>
            </div>

            {/* Countdown Timer & Resend OTP Link */}
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 pt-1">
              <span>Didn't receive code?</span>
              {countdown > 0 ? (
                <span className="text-slate-400">Resend OTP in {formatTimer(countdown)}</span>
              ) : (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className="text-teal-700 font-bold hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw size={12} /> Resend OTP
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 text-white font-bold text-xs rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 hover:opacity-90"
              style={{ background: NAVY }}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                "Verify OTP →"
              )}
            </button>
          </form>
        )}

        {/* STEP 3 — Set New Password */}
        {step === 3 && (
          <div className="space-y-4">
            {/* Green Success Card Screen */}
            {successMsg ? (
              <div className="text-center py-4 space-y-4 animate-in zoom-in-95 duration-200">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle size={36} />
                </div>
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight" style={{ fontFamily: "Lexend, sans-serif" }}>
                    Password Reset Successfully!
                  </h2>
                  <p className="text-xs text-slate-500 font-semibold mt-2">
                    Redirecting to login in {redirectCountdown}...
                  </p>
                </div>
                <button
                  onClick={() => navigate("login")}
                  className="w-full py-3.5 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer hover:opacity-90"
                  style={{ background: NAVY }}
                >
                  Go to Login Now →
                </button>
              </div>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center mb-1">
                  <Lock size={22} />
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-slate-900 tracking-tight" style={{ fontFamily: "Lexend, sans-serif" }}>
                    Set New Password
                  </h2>
                  <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                    Create a strong new password for your EduPortal account.
                  </p>
                </div>

                {/* Input 1: New Password */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">New Password</label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={newPassword}
                      onChange={(e) => { setNewPassword(e.target.value); setErrorMsg(""); }}
                      placeholder="Minimum 6 characters"
                      className="w-full border border-slate-300 rounded-xl pl-10 pr-10 py-3 text-xs font-semibold outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 bg-white text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  {/* Live Password Strength Meter Bar */}
                  {newPassword && (
                    <div className="mt-2 space-y-1">
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full ${strength.color} transition-all duration-300`} style={{ width: strength.pct }}></div>
                      </div>
                      <div className="text-[10px] font-bold text-slate-500">
                        Strength: <span className={strength.color.includes("emerald") ? "text-emerald-600" : strength.color.includes("amber") ? "text-amber-600" : "text-rose-600"}>{strength.label}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input 2: Confirm New Password */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Confirm New Password</label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => { setConfirmPassword(e.target.value); setErrorMsg(""); }}
                      placeholder="Re-enter new password"
                      className="w-full border border-slate-300 rounded-xl pl-10 pr-10 py-3 text-xs font-semibold outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 bg-white text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  {/* Real-time Match Indicator */}
                  {isMismatch && (
                    <p className="mt-1 text-[11px] font-bold text-rose-600 flex items-center gap-1">
                      <Lock size={12} /> Passwords do not match
                    </p>
                  )}
                  {isMatch && (
                    <p className="mt-1 text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                      <CheckCircle size={12} /> Passwords match
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitDisabled}
                  className="w-full py-3.5 text-white font-bold text-xs rounded-xl shadow-xs transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 hover:opacity-90 mt-2"
                  style={{ background: NAVY }}
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Resetting Password...</span>
                    </>
                  ) : (
                    "Reset Password"
                  )}
                </button>
              </form>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

export function ForgotPasswordPage(props) {
  return <ForgotPassword {...props} />;
}
