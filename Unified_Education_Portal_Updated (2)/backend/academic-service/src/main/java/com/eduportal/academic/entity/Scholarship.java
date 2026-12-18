package com.eduportal.academic.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "scholarships")
public class Scholarship {
    @Id
    private String id;
    private String name;
    private String provider;
    private String amount;
    private String deadline;
    private String eligibility;
    private String status;
    private Boolean applied;

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }
    public String getAmount() { return amount; }
    public void setAmount(String amount) { this.amount = amount; }
    public String getDeadline() { return deadline; }
    public void setDeadline(String deadline) { this.deadline = deadline; }
    public String getEligibility() { return eligibility; }
    public void setEligibility(String eligibility) { this.eligibility = eligibility; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Boolean getApplied() { return applied; }
    public void setApplied(Boolean applied) { this.applied = applied; }
}
