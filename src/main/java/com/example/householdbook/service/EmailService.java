package com.example.householdbook.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.backend.url}")
    private String backendUrl;

    // メール認証
    public void sendVerificationEmail(String toEmail, String token) {
        String subject = "【家計簿アプリ】メールアドレスの確認";
        String confirmationUrl = backendUrl + "/api/auth/verify?token=" + token;
        String message = "以下のリンクをクリックしてアカウントを有効化してください:\n" + confirmationUrl;

        SimpleMailMessage email = new SimpleMailMessage();
        email.setTo(toEmail);
        email.setSubject(subject);
        email.setText(message);
        email.setFrom("noreply@householdbook.com");

        mailSender.send(email);
    }

    //　パスワードリセットメール
    public void sendPasswordResetEmail(String toEmail, String token) {
        // フロントエンドのパスワード再設定画面へのURL
        String resetUrl = "http://localhost:5173/reset-password?token=" + token;
        
        String subject = "【家計簿アプリ】パスワード再設定のご案内";
        String message = "以下のリンクをクリックして、新しいパスワードを設定してください。\n" +
                         "このリンクは30分間有効です。\n\n" +
                         resetUrl;

        SimpleMailMessage email = new SimpleMailMessage();
        email.setTo(toEmail);
        email.setSubject(subject);
        email.setText(message);
        email.setFrom("noreply@householdbook.com");

        mailSender.send(email);
    }
    
}