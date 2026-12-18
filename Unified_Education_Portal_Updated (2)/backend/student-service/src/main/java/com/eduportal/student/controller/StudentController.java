package com.eduportal.student.controller;

import com.eduportal.student.entity.*;
import com.eduportal.student.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/student")
public class StudentController {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private StudentAssignmentRepository assignmentRepository;

    @Autowired
    private ResultRepository resultRepository;

    @Autowired
    private AttendanceSubjectRepository attendanceRepository;

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(@RequestHeader("X-User-Email") String email) {
        Optional<Student> opt = studentRepository.findByEmail(email);
        if (opt.isPresent()) {
            return ResponseEntity.ok(opt.get());
        }
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestHeader("X-User-Email") String email, @RequestBody Student update) {
        Optional<Student> opt = studentRepository.findByEmail(email);
        if (opt.isPresent()) {
            Student existing = opt.get();
            existing.setPhone(update.getPhone());
            existing.setAddress(update.getAddress());
            existing.setDob(update.getDob());
            return ResponseEntity.ok(studentRepository.save(existing));
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/assignments")
    public ResponseEntity<List<StudentAssignment>> getAssignments(@RequestHeader("X-User-Id") String studentId) {
        return ResponseEntity.ok(assignmentRepository.findByStudentId(studentId));
    }

    @PostMapping("/assignments/submit")
    public ResponseEntity<?> submitAssignment(@RequestHeader("X-User-Id") String studentId, @RequestBody Map<String, String> body) {
        String assignmentId = body.get("id");
        String filePath = body.get("filePath");

        Optional<StudentAssignment> opt = assignmentRepository.findById(assignmentId);
        if (opt.isPresent()) {
            StudentAssignment assignment = opt.get();
            assignment.setStatus("Submitted");
            assignment.setFilePath(filePath);
            return ResponseEntity.ok(assignmentRepository.save(assignment));
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/results")
    public ResponseEntity<List<Result>> getResults(@RequestHeader("X-User-Id") String studentId) {
        return ResponseEntity.ok(resultRepository.findByStudentId(studentId));
    }

    @GetMapping("/attendance")
    public ResponseEntity<List<AttendanceSubject>> getAttendance(@RequestHeader("X-User-Id") String studentId) {
        return ResponseEntity.ok(attendanceRepository.findByStudentId(studentId));
    }

    // CRUD operations for Admin Portal
    @GetMapping("/all")
    public ResponseEntity<List<Student>> getAllStudents() {
        return ResponseEntity.ok(studentRepository.findAll());
    }

    @PostMapping("/all")
    public ResponseEntity<Student> createStudent(@RequestBody Student student) {
        return ResponseEntity.ok(studentRepository.save(student));
    }

    @PutMapping("/all")
    public ResponseEntity<Student> updateStudent(@RequestBody Student student) {
        return ResponseEntity.ok(studentRepository.save(student));
    }

    @DeleteMapping("/all/{id}")
    public ResponseEntity<?> deleteStudent(@PathVariable String id) {
        studentRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Student deleted successfully"));
    }
}
