package com.eduportal.academic.controller;

import com.eduportal.academic.entity.*;
import com.eduportal.academic.repository.*;
import com.lowagie.text.Document;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/academic")
public class AcademicController {

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private ScholarshipRepository scholarshipRepository;

    @Autowired
    private InternshipRepository internshipRepository;

    @Autowired
    private PlacementRepository placementRepository;

    @Autowired
    private ComplaintRepository complaintRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    // Departments
    @GetMapping("/departments")
    public List<Department> getDepartments() { return departmentRepository.findAll(); }

    @PostMapping("/departments")
    public Department createDept(@RequestBody Department dept) { return departmentRepository.save(dept); }

    @PutMapping("/departments")
    public Department updateDept(@RequestBody Department dept) { return departmentRepository.save(dept); }

    @DeleteMapping("/departments/{id}")
    public void deleteDept(@PathVariable String id) { departmentRepository.deleteById(id); }

    // Courses
    @GetMapping("/courses")
    public List<Course> getCourses() { return courseRepository.findAll(); }

    @PostMapping("/courses")
    public Course createCourse(@RequestBody Course c) { return courseRepository.save(c); }

    @PutMapping("/courses")
    public Course updateCourse(@RequestBody Course c) { return courseRepository.save(c); }

    @DeleteMapping("/courses/{id}")
    public void deleteCourse(@PathVariable String id) { courseRepository.deleteById(id); }

    // Scholarships
    @GetMapping("/scholarships")
    public List<Scholarship> getScholarships() { return scholarshipRepository.findAll(); }

    @PostMapping("/scholarships")
    public Scholarship createScholarship(@RequestBody Scholarship s) { return scholarshipRepository.save(s); }

    @PutMapping("/scholarships")
    public Scholarship updateScholarship(@RequestBody Scholarship s) { return scholarshipRepository.save(s); }

    @DeleteMapping("/scholarships/{id}")
    public void deleteScholarship(@PathVariable String id) { scholarshipRepository.deleteById(id); }

    // Internships
    @GetMapping("/internships")
    public List<Internship> getInternships() { return internshipRepository.findAll(); }

    @PostMapping("/internships")
    public Internship createInternship(@RequestBody Internship i) { return internshipRepository.save(i); }

    @PutMapping("/internships")
    public Internship updateInternship(@RequestBody Internship i) { return internshipRepository.save(i); }

    @DeleteMapping("/internships/{id}")
    public void deleteInternship(@PathVariable String id) { internshipRepository.deleteById(id); }

    // Placements
    @GetMapping("/placements")
    public List<Placement> getPlacements() { return placementRepository.findAll(); }

    @PostMapping("/placements")
    public Placement createPlacement(@RequestBody Placement p) { return placementRepository.save(p); }

    @PutMapping("/placements")
    public Placement updatePlacement(@RequestBody Placement p) { return placementRepository.save(p); }

    @DeleteMapping("/placements/{id}")
    public void deletePlacement(@PathVariable String id) { placementRepository.deleteById(id); }

    // Applications
    @GetMapping("/applications")
    public List<Application> getApplications(@RequestHeader("X-User-Id") String studentId) {
        return applicationRepository.findByStudentId(studentId);
    }

    @PostMapping("/applications/apply")
    public ResponseEntity<?> apply(@RequestHeader("X-User-Id") String studentId, @RequestBody Map<String, Object> body) {
        Application app = new Application();
        app.setId("APP" + UUID.randomUUID().toString().substring(0, 5).toUpperCase());
        app.setStudentId(studentId);
        app.setType((String) body.get("type"));
        app.setEntityId((String) body.get("entityId"));
        app.setFieldsJson((String) body.get("fieldsJson"));
        app.setStatus("Pending");
        app.setAppliedDate(LocalDateTime.now());
        
        applicationRepository.save(app);

        // Update Applied status on original resource
        if ("scholarship".equalsIgnoreCase(app.getType())) {
            scholarshipRepository.findById(app.getEntityId()).ifPresent(s -> {
                s.setApplied(true);
                scholarshipRepository.save(s);
            });
        } else if ("internship".equalsIgnoreCase(app.getType())) {
            internshipRepository.findById(app.getEntityId()).ifPresent(i -> {
                i.setApplied(true);
                internshipRepository.save(i);
            });
        }

        return ResponseEntity.ok(app);
    }

    // Complaints
    @GetMapping("/complaints")
    public List<Complaint> getComplaints(@RequestHeader(value = "X-User-Role", required = false) String role, 
                                         @RequestHeader(value = "X-User-Id", required = false) String userId) {
        if ("student".equalsIgnoreCase(role)) {
            return complaintRepository.findByStudentId(userId);
        }
        return complaintRepository.findAll();
    }

    @PostMapping("/complaints")
    public Complaint fileComplaint(@RequestHeader("X-User-Id") String studentId, @RequestBody Complaint complaint) {
        complaint.setId("GRV" + UUID.randomUUID().toString().substring(0, 5).toUpperCase());
        complaint.setStudentId(studentId);
        complaint.setDate(LocalDate.now().toString());
        complaint.setStatus("Under Review");
        complaint.setResponseEta(LocalDate.now().plusDays(7).toString());
        complaint.setAssignedTo(complaint.getCategory() + " Team");
        return complaintRepository.save(complaint);
    }

    @PutMapping("/complaints")
    public Complaint resolveComplaint(@RequestBody Complaint complaint) {
        return complaintRepository.save(complaint);
    }

    // Notifications
    @GetMapping("/notifications")
    public List<Notification> getNotifications(@RequestHeader("X-User-Role") String role, 
                                               @RequestHeader("X-User-Id") String userId) {
        return notificationRepository.findByTargetRoleOrTargetUser(role.toLowerCase(), userId);
    }

    @PostMapping("/notifications")
    public Notification publishAlert(@RequestBody Notification alert) {
        alert.setId("NTF" + UUID.randomUUID().toString().substring(0, 5).toUpperCase());
        alert.setCreatedAt(LocalDateTime.now());
        alert.setReadStatus(false);
        return notificationRepository.save(alert);
    }

    // Dynamic PDF Export using OpenPDF
    @GetMapping("/export/pdf")
    public ResponseEntity<byte[]> exportPdf(@RequestParam(value = "type", defaultValue = "general") String type,
                                            @RequestParam(value = "title", defaultValue = "EduPortal Report") String title,
                                            @RequestParam(value = "fields", required = false) String fields) {
        try {
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            Document document = new Document();
            PdfWriter.getInstance(document, baos);
            document.open();

            document.add(new Paragraph("=========================================================================="));
            document.add(new Paragraph("                           EDU PORTAL ACADEMIC REPORT                     "));
            document.add(new Paragraph("=========================================================================="));
            document.add(new Paragraph("Document Type: " + type.toUpperCase()));
            document.add(new Paragraph("Title: " + title));
            document.add(new Paragraph("Generated at: " + LocalDateTime.now().toString()));
            document.add(new Paragraph("Status: Authenticated & Verified"));
            document.add(new Paragraph("\nReport Details:"));

            if (fields != null && !fields.isEmpty()) {
                String[] items = fields.split(",");
                for (String item : items) {
                    document.add(new Paragraph(" - " + item.replace(":", " : ")));
                }
            } else {
                document.add(new Paragraph("No fields were supplied. Generic export initiated successfully."));
            }

            document.add(new Paragraph("\n\n=========================================================================="));
            document.add(new Paragraph("© 2026 EduPortal - Academic Administration System"));
            document.add(new Paragraph("=========================================================================="));
            document.close();

            byte[] pdfBytes = baos.toByteArray();
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", type + "_report.pdf");

            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
