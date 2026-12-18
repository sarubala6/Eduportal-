package com.eduportal.faculty.repository;

import com.eduportal.faculty.entity.ClassPeriod;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ClassPeriodRepository extends JpaRepository<ClassPeriod, String> {
    List<ClassPeriod> findByFacultyId(String facultyId);
}
