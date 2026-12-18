package com.eduportal.faculty.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "class_periods")
public class ClassPeriod {
    @Id
    private String id;
    private String label;
    private String subject;
    private String batch;
    private String facultyId;

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public String getBatch() { return batch; }
    public void setBatch(String batch) { this.batch = batch; }
    public String getFacultyId() { return facultyId; }
    public void setFacultyId(String facultyId) { this.facultyId = facultyId; }
}
