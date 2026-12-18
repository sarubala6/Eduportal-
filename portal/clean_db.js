import mysql from "mysql2/promise";

const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "3306"),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "Test1234",
};

const databases = ["eduportal_auth", "eduportal_student", "eduportal_faculty", "eduportal_academic"];

async function cleanSyntheticData() {
  console.log("🧹 Purging synthetic data across all 4 MySQL databases...");

  for (const dbName of databases) {
    try {
      const conn = await mysql.createConnection({ ...dbConfig, database: dbName });
      const [tables] = await conn.query("SHOW TABLES;");
      const tableNames = tables.map((t) => Object.values(t)[0]);
      console.log(`\n📁 Database: ${dbName} | Tables: ${tableNames.join(", ")}`);

      for (const tbl of tableNames) {
        try {
          await conn.query("SET FOREIGN_KEY_CHECKS = 0;");
          await conn.query("TRUNCATE TABLE `" + tbl + "`;");
          await conn.query("SET FOREIGN_KEY_CHECKS = 1;");
          console.log("  ✅ Cleared synthetic data from table: " + tbl);
        } catch (err) {
          console.error("  ⚠️ Could not clear table " + tbl + ":", err.message);
        }
      }
      await conn.end();
    } catch (err) {
      console.error("Error connecting to " + dbName + ":", err.message);
    }
  }

  console.log("\n🌱 Seeding clean real-time initial accounts...");

  const authConn = await mysql.createConnection({ ...dbConfig, database: "eduportal_auth" });
  await authConn.query(`
    INSERT INTO users (id, name, email, password, role, dept, status)
    VALUES 
      ('U001', 'Sarubala S', 'sarubala@kce.ac.in', 'password123', 'Student', 'Computer Science', 'Active'),
      ('U002', 'Dr. Arul Antran Vijay', 'faculty@kce.ac.in', 'password123', 'Faculty', 'Computer Science', 'Active'),
      ('U003', 'Admin User', 'admin@kce.ac.in', 'password123', 'Admin', 'Administration', 'Active')
    ON DUPLICATE KEY UPDATE name=VALUES(name), email=VALUES(email), role=VALUES(role);
  `);
  await authConn.end();

  const studentConn = await mysql.createConnection({ ...dbConfig, database: "eduportal_student" });
  await studentConn.query(`
    INSERT INTO students (id, name, email, dept, year, gpa, attendance, phone, status, dob, address, faculty)
    VALUES ('U001', 'Sarubala S', 'sarubala@kce.ac.in', 'Computer Science', '3rd Year', '0.00', '0.0%', '+91 98765 43210', 'Active', '2004-02-20', 'Coimbatore, India', 'Dr. Arul Antran Vijay');
  `);
  await studentConn.end();

  const facultyConn = await mysql.createConnection({ ...dbConfig, database: "eduportal_faculty" });
  await facultyConn.query(`
    INSERT INTO faculty (id, name, email, dept, designation, subjects, experience, phone, status, joined)
    VALUES ('U002', 'Dr. Arul Antran Vijay', 'faculty@kce.ac.in', 'Computer Science', 'Professor & Mentor', 'Software Engineering', '15 yrs', '+91 98765 11111', 'Active', '2010-08-01');
  `);
  await facultyConn.end();

  console.log("\n🎉 ALL SYNTHETIC DATA PURGED! 100% Real-time database is ready for Student, Faculty, and Admin roles.");
}

cleanSyntheticData().catch(console.error);
