package com.eduportal.academic.repository;

import com.eduportal.academic.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, String> {
    List<Notification> findByTargetRole(String targetRole);

    @Query("SELECT n FROM Notification n WHERE n.targetRole = :role OR n.targetUser = :userId OR n.targetRole = 'all'")
    List<Notification> findByTargetRoleOrTargetUser(@Param("role") String role, @Param("userId") String userId);
}
