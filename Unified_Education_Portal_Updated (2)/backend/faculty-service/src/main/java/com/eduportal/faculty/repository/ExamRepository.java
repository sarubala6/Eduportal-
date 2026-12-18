package com.eduportal.faculty.repository;

import com.eduportal.faculty.entity.Exam;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExamRepository extends JpaRepository<Exam, String> {
    List<Exam> findByFacultyId(String facultyId);
}
