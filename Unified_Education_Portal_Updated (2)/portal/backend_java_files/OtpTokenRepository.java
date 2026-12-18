package com.eduportal.repository;

import com.eduportal.entity.OtpToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import java.util.Optional;

@Repository
public interface OtpTokenRepository extends JpaRepository<OtpToken, Long> {

    Optional<OtpToken> findByEmailAndUsedFalse(String email);

    Optional<OtpToken> findByEmailAndResetToken(String email, String resetToken);

    @Transactional
    void deleteByEmail(String email);
}
