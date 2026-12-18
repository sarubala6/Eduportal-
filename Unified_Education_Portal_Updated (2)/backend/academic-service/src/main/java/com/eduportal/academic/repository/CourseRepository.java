package com.eduportal.academic.repository;

import com.eduportal.academic.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CourseRepository extends JpaRepository<Course, String> {
    List<Course> findByDept(String dept);
}
