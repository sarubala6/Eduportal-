package com.eduportal.academic.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "placements")
public class Placement {
    @Id
    private String id;
    private String company;
    private String role;
    private String packageAmt;
    private String date;
    private String eligibility;
    private String status;

    @Column(name = "job_description", columnDefinition = "TEXT")
    private String jobDescription;
    @Column(name = "required_skills")
    private String requiredSkills;
    private String deadline;
    @Column(name = "eligible_departments")
    private String eligibleDepartments;
    @Column(name = "min_cgpa")
    private Double minCgpa;
    private String batch;
    @Column(name = "job_type")
    private String jobType;
    private String location;
    private Integer openings;
    @Column(name = "app_start_date")
    private String appStartDate;
    @Column(name = "selection_process", columnDefinition = "TEXT")
    private String selectionProcess;

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCompany() { return company; }
    public void setCompany(String company) { this.company = company; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getPackageAmt() { return packageAmt; }
    public void setPackageAmt(String packageAmt) { this.packageAmt = packageAmt; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public String getEligibility() { return eligibility; }
    public void setEligibility(String eligibility) { this.eligibility = eligibility; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getJobDescription() { return jobDescription; }
    public void setJobDescription(String jobDescription) { this.jobDescription = jobDescription; }
    public String getRequiredSkills() { return requiredSkills; }
    public void setRequiredSkills(String requiredSkills) { this.requiredSkills = requiredSkills; }
    public String getDeadline() { return deadline; }
    public void setDeadline(String deadline) { this.deadline = deadline; }
    public String getEligibleDepartments() { return eligibleDepartments; }
    public void setEligibleDepartments(String eligibleDepartments) { this.eligibleDepartments = eligibleDepartments; }
    public Double getMinCgpa() { return minCgpa; }
    public void setMinCgpa(Double minCgpa) { this.minCgpa = minCgpa; }
    public String getBatch() { return batch; }
    public void setBatch(String batch) { this.batch = batch; }
    public String getJobType() { return jobType; }
    public void setJobType(String jobType) { this.jobType = jobType; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public Integer getOpenings() { return openings; }
    public void setOpenings(Integer openings) { this.openings = openings; }
    public String getAppStartDate() { return appStartDate; }
    public void setAppStartDate(String appStartDate) { this.appStartDate = appStartDate; }
    public String getSelectionProcess() { return selectionProcess; }
    public void setSelectionProcess(String selectionProcess) { this.selectionProcess = selectionProcess; }
}
