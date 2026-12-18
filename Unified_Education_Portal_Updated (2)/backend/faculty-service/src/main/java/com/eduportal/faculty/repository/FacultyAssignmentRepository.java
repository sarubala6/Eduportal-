package com.eduportal.faculty.repository;

import com.eduportal.faculty.entity.FacultyAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FacultyAssignmentRepository extends JpaRepository<FacultyAssignment, String> {
    List<FacultyAssignment> findByFacultyId(String facultyId);
}
