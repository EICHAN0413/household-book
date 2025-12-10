package com.example.householdbook.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.householdbook.entity.PasswordResetToken;
import com.example.householdbook.entity.User;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {
	
    Optional<PasswordResetToken> findByToken(String token);
    void deleteByUser(User user);
    
}