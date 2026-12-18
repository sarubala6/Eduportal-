package com.eduportal.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendOtpEmail(String toEmail, String otp) {
        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

            helper.setFrom("preethisasikumar28@gmail.com", "EduPortal Support");
            helper.setTo(toEmail);
            helper.setSubject("EduPortal — Your Password Reset OTP");

            String htmlContent = "<div style=\"font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff;\">"
                    + "<div style=\"text-align: center; margin-bottom: 24px;\">"
                    + "<h1 style=\"color: #0F2C4B; margin: 0; font-size: 24px; font-weight: 800;\">EduPortal</h1>"
                    + "<p style="color: #0d9488; font-size: 13px; font-weight: 600; margin-top: 4px;\">Karpagam College of Engineering</p>"
                    + "</div>"
                    + "<p style=\"color: #334155; font-size: 14px; line-height: 1.6;\">Hello,</p>"
                    + "<p style=\"color: #334155; font-size: 14px; line-height: 1.6;\">You requested a password reset for your EduPortal account. Your 6-digit verification code is:</p>"
                    + "<div style=\"background-color: #f0fdf4; border: 2px solid #0d9488; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0;\">"
                    + "<span style=\"font-family: monospace; font-size: 38px; font-weight: bold; letter-spacing: 12px; color: #0F2C4B;\">" + otp + "</span>"
                    + "</div>"
                    + "<p style=\"color: #475569; font-size: 13px; font-weight: 600;\">This OTP is valid for 10 minutes only.</p>"
                    + "<p style=\"color: #64748b; font-size: 12px;\">If you did not request this password reset, please ignore this email.</p>"
                    + "<hr style=\"border: none; border-top: 1px solid #f1f5f9; margin: 24px 0;\" />"
                    + "<p style=\"color: #94a3b8; font-size: 11px; text-align: center; margin: 0;\">Karpagam College of Engineering — EduPortal System</p>"
                    + "</div>";

            helper.setText(htmlContent, true);
            mailSender.send(mimeMessage);
            System.out.println("📧 [EmailService] HTML OTP email sent successfully to " + toEmail);

        } catch (MessagingException e) {
            System.err.println("❌ [EmailService Error] Failed to send email to " + toEmail + ": " + e.getMessage());
            throw new RuntimeException("Failed to send OTP email: " + e.getMessage(), e);
        } catch (Exception e) {
            System.err.println("❌ [EmailService Error] Unexpected error sending email: " + e.getMessage());
            throw new RuntimeException("Unexpected error sending email: " + e.getMessage(), e);
        }
    }
}
