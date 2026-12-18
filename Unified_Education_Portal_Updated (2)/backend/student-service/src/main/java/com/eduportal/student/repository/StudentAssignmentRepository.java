package com.eduportal.student.repository;

import com.eduportal.student.entity.StudentAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StudentAssignmentRepository extends JpaRepository<StudentAssignment, String> {
    List<StudentAssignment> findByStudentId(String studentId);
}
