export const COMPLAINT_DEPT_MAP = {
  Infrastructure: "Infrastructure & Facilities Department",
  Academic: "Academic Affairs Office",
  Finance: "Finance & Accounts Department",
  Facilities: "Facilities Management Department",
  IT: "IT Services Department",
  Other: "General Administration"
};

export const ENTITY_FORM_CONFIG = {
  student: {
    title: "Student",
    idPrefix: "23CS",
    fields: [
      ["name", "Full Name", "text"],
      ["rollNo", "Roll Number", "text"],
      ["email", "Email", "text"],
      ["dept", "Department", "dept_select"],
      ["year", "Year of Study", "select", ["1", "2", "3", "4"]],
      ["gender", "Gender", "select", ["Male", "Female", "Other"]],
      ["phone", "Phone Number", "phone"]
    ]
  },
  faculty: {
    title: "Faculty",
    idPrefix: "F",
    fields: [
      ["name", "Full Name", "text"],
      ["empId", "Employee ID", "text"],
      ["email", "Email", "text"],
      ["dept", "Department", "dept_select"],
      ["designation", "Designation", "select", ["Assistant Professor", "Associate Professor", "Professor", "HOD"]],
      ["phone", "Phone", "phone"],
      ["gender", "Gender", "select", ["Male", "Female", "Other"]]
    ]
  },
  department: {
    title: "Department",
    idPrefix: "D",
    fields: [
      ["name", "Department Name"],
      ["code", "Code"],
      ["hod", "HoD"],
      ["faculty", "Faculty Count"],
      ["students", "Student Count"],
      ["established", "Established Year"]
    ]
  },
  subject: {
    title: "Subject",
    idPrefix: "SUBJ",
    fields: [
      ["code", "Subject Code", "text"],
      ["name", "Subject Name", "text"],
      ["credits", "Credits", "number"],
      ["semester", "Semester", "select", ["1", "2", "3", "4", "5", "6", "7", "8"]],
      ["departments", "Select Departments Having This Subject", "dept_checkboxes"]
    ]
  },
  course: {
    title: "Subject",
    idPrefix: "SUBJ",
    fields: [
      ["code", "Subject Code", "text"],
      ["name", "Subject Name", "text"],
      ["credits", "Credits", "number"],
      ["semester", "Semester", "select", ["1", "2", "3", "4", "5", "6", "7", "8"]],
      ["departments", "Select Departments Having This Subject", "dept_checkboxes"]
    ]
  },
  scholarship: {
    title: "Scholarship",
    idPrefix: "SCH",
    fields: [
      ["name", "Scholarship Name", "text"],
      ["provider", "Provider", "text"],
      ["amount", "Amount (₹)", "number"],
      ["deadline", "Deadline", "date"],
      ["min_cgpa", "Min CGPA (0.00–10.00)", "number"],
      ["department", "Department", "dept_select_with_all"],
      ["eligibility", "Eligibility (short description)", "text"],
      ["description", "Description", "textarea"]
    ]
  },
  placement: {
    title: "Placement Drive",
    idPrefix: "P",
    fields: [
      ["company", "Company Name", "text"],
      ["role", "Job Role / Position", "text"],
      ["package_amt", "Package (LPA)", "number"],
      ["location", "Job Location", "text"],
      ["date", "Drive Date", "date"],
      ["deadline", "Registration Deadline", "date"],
      ["min_cgpa", "Min CGPA (0.00–10.00)", "number"],
      ["openings", "Number of Openings", "number"],
      ["eligible_departments", "Eligible Departments", "dept_checkboxes"],
      ["required_skills", "Required Skills (comma separated)", "text"],
      ["job_description", "Job Description", "textarea"],
      ["selection_process", "Selection Process", "textarea"]
    ]
  },
  user: {
    title: "User",
    idPrefix: "U",
    fields: [
      ["name", "Full Name"],
      ["email", "Email"],
      ["role", "Role"],
      ["dept", "Department"],
      ["status", "Status"]
    ]
  }
};
