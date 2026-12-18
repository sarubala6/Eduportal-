package com.eduportal.faculty.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "faculty_assignments")
public class FacultyAssignment {
    @Id
    private String id;
    private String subject;
    private String title;
    private String assigned;
    private String due;
    private String submitted;
    private String status;
    private String facultyId;

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getAssigned() { return assigned; }
    public void setAssigned(String assigned) { this.assigned = assigned; }
    public String getDue() { return due; }
    public void setDue(String due) { this.due = due; }
    public String getSubmitted() { return submitted; }
    public void setSubmitted(String submitted) { this.submitted = submitted; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getFacultyId() { return facultyId; }
    public void setFacultyId(String facultyId) { this.facultyId = facultyId; }
}
