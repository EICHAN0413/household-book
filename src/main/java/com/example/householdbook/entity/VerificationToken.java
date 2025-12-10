package com.example.householdbook.entity;

import java.time.LocalDateTime;
import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
public class VerificationToken {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    // トークン文字列 (UUIDなど)
    private String token;

    // どのユーザーのトークンか
    @OneToOne(targetEntity = User.class, fetch = FetchType.EAGER)
    @JoinColumn(nullable = false, name = "user_id")
    private User user;

    // 有効期限
    private LocalDateTime expiryDate;

    // コンストラクタ
    public VerificationToken(User user) {
        this.user = user;
        this.expiryDate = LocalDateTime.now().plusHours(12);
        this.token = UUID.randomUUID().toString();
    }
}