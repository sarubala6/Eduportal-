import mysql from "mysql2/promise";
const conn = await mysql.createConnection({ host: "localhost", port: 3306, user: "root", password: "Test1234", database: "eduportal_academic" });
await conn.query("TRUNCATE TABLE exams;");
console.log("Cleared exams table in MySQL");
await conn.end();
