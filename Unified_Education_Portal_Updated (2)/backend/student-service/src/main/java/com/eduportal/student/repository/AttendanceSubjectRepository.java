package com.eduportal.student.repository;

import com.eduportal.student.entity.AttendanceSubject;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AttendanceSubjectRepository extends JpaRepository<AttendanceSubject, Long> {
    List<AttendanceSubject> findByStudentId(String studentId);
}
