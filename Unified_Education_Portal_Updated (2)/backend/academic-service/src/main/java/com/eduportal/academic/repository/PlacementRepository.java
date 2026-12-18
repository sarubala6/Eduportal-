package com.eduportal.academic.repository;

import com.eduportal.academic.entity.Placement;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlacementRepository extends JpaRepository<Placement, String> {
}
