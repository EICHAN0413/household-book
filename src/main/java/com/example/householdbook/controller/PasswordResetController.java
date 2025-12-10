package com.example.householdbook.controller;

import java.time.LocalDateTime;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.householdbook.entity.PasswordResetToken;
import com.example.householdbook.entity.User;
import com.example.householdbook.repository.PasswordResetTokenRepository;
import com.example.householdbook.repository.UserRepository;
import com.example.householdbook.service.EmailService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth/password")
@RequiredArgsConstructor
public class PasswordResetController {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    // リセットメールの送信要求
    @PostMapping("/forgot")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> payload) {
    	
        String email = payload.get("email");
        User user = userRepository.findByEmail(email).orElse(null);

        // ユーザ存在する場合
        if (user != null) {
            // トークン生成と保存
            PasswordResetToken token = new PasswordResetToken(user);
            tokenRepository.save(token);
            // メール送信
            emailService.sendPasswordResetEmail(user.getEmail(), token.getToken());
        }

        // 常に成功を返す（存在しないメアドかどうかの推測を防ぐため）
        return ResponseEntity.ok("If an account exists for that email, we have sent a password reset link.");
    }

    // 新しいパスワードの設定
    @PostMapping("/reset")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> payload) {
        String token = payload.get("token");
        String newPassword = payload.get("password");

        PasswordResetToken resetToken = tokenRepository.findByToken(token)
                .orElse(null);

        if (resetToken == null) {
            return ResponseEntity.badRequest().body("Invalid token");
        }

        if (resetToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            return ResponseEntity.badRequest().body("Token expired");
        }

        // パスワード更新
        User user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // 使用済みトークン削除
        tokenRepository.delete(resetToken);

        return ResponseEntity.ok("Password reset successfully");
    }
}