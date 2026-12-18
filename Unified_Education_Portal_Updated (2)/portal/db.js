import mysql from "mysql2/promise";

// MySQL Connection Configuration
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "3306"),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "Test1234",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Create Pool for each microservice database
export const authPool = mysql.createPool({ ...dbConfig, database: "eduportal_auth" });
export const studentPool = mysql.createPool({ ...dbConfig, database: "eduportal_student" });
export const facultyPool = mysql.createPool({ ...dbConfig, database: "eduportal_faculty" });
export const academicPool = mysql.createPool({ ...dbConfig, database: "eduportal_academic" });

console.log("🔌 Connected to MySQL pools for eduportal_auth, eduportal_student, eduportal_faculty, eduportal_academic");
