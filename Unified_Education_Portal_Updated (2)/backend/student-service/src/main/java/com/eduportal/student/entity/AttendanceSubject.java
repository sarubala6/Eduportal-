package com.eduportal.student.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "attendance_subjects")
public class AttendanceSubject {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String studentId;
    private String subject;
    private Integer attended;
    private Integer total;
    private Double percentage;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public Integer getAttended() { return attended; }
    public void setAttended(Integer attended) { this.attended = attended; }
    public Integer getTotal() { return total; }
    public void setTotal(Integer total) { this.total = total; }
    public Double getPercentage() { return percentage; }
    public void setPercentage(Double percentage) { this.percentage = percentage; }
}
