// UI Configuration and Theme re-exports ONLY
export { NAVY, GOLD, BADGE_MAP } from "./themeConfig.js";
export { COMPLAINT_DEPT_MAP } from "./formConfig.js";

export const ENTITY_FORM_CONFIG = {
  student: { title: "Student", idPrefix: "", fields: [["name", "Full Name"], ["email", "Email"], ["dept", "Department"], ["year", "Year"], ["phone", "Phone"], ["status", "Status"]] }
};
