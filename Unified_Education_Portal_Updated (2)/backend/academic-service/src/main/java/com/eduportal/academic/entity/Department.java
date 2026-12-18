package com.eduportal.academic.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "departments")
public class Department {
    @Id
    private String id;
    private String name;
    private String code;
    private String hod;
    private Integer faculty;
    private Integer students;
    private Integer courses;
    private Integer established;

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getHod() { return hod; }
    public void setHod(String hod) { this.hod = hod; }
    public Integer getFaculty() { return faculty; }
    public void setFaculty(Integer faculty) { this.faculty = faculty; }
    public Integer getStudents() { return students; }
    public void setStudents(Integer students) { this.students = students; }
    public Integer getCourses() { return courses; }
    public void setCourses(Integer courses) { this.courses = courses; }
    public Integer getEstablished() { return established; }
    public void setEstablished(Integer established) { this.established = established; }
}
