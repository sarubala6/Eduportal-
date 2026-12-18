package com.eduportal.student.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "student_assignments")
public class StudentAssignment {
    @Id
    private String id;
    private String subject;
    private String title;
    private String due;
    private String status;
    private String marks;
    private String studentId;
    private String filePath;

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDue() { return due; }
    public void setDue(String due) { this.due = due; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getMarks() { return marks; }
    public void setMarks(String marks) { this.marks = marks; }
    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }
    public String getFilePath() { return filePath; }
    public void setFilePath(String filePath) { this.filePath = filePath; }
}
