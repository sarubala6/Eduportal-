package com.eduportal.faculty.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "exams")
public class Exam {
    @Id
    private String id;
    private String subject;
    private String date;
    private String time;
    private String room;
    private String duration;
    private String type;
    private String facultyId;
    private String status;

    public Exam() {}

    public Exam(String id, String subject, String date, String time, String room, String duration, String type, String facultyId, String status) {
        this.id = id;
        this.subject = subject;
        this.date = date;
        this.time = time;
        this.room = room;
        this.duration = duration;
        this.type = type;
        this.facultyId = facultyId;
        this.status = status;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public String getTime() { return time; }
    public void setTime(String time) { this.time = time; }

    public String getRoom() { return room; }
    public void setRoom(String room) { this.room = room; }

    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getFacultyId() { return facultyId; }
    public void setFacultyId(String facultyId) { this.facultyId = facultyId; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
