export function detectRoleFromEmail(email) {
  const e = (email || "").trim().toLowerCase();
  if (!e) return "student";
  if (e === "admin@edu.in" || e.includes("admin")) return "admin";
  if (
    e.includes("faculty") ||
    e.includes("prof") ||
    e.includes("dr.") ||
    e.includes("teacher") ||
    e.includes("hod") ||
    e.includes("raji") ||
    e.includes("lydia") ||
    e.includes("sunita") ||
    e.includes("ramesh")
  ) return "faculty";
  return "student";
}
