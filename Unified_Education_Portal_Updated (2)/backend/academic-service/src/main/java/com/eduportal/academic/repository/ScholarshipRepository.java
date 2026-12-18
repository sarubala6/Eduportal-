package com.eduportal.academic.repository;

import com.eduportal.academic.entity.Scholarship;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ScholarshipRepository extends JpaRepository<Scholarship, String> {
}
