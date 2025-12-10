package com.example.householdbook.controller;

import java.security.Principal;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.householdbook.dto.SubscriptionDto;
import com.example.householdbook.entity.User;
import com.example.householdbook.repository.UserRepository;
import com.example.householdbook.service.NotificationService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    // 購読登録
    @PostMapping("/subscribe")
    public ResponseEntity<?> subscribe(@RequestBody SubscriptionDto dto, Principal principal) {
        User user = userRepository.findByUsername(principal.getName()).orElseThrow();
        notificationService.subscribe(
            user, 
            dto.getEndpoint(), 
            dto.getKeys().getP256dh(), 
            dto.getKeys().getAuth()
        );
        return ResponseEntity.ok().build();
    }
    
    // 購読解除
    @PostMapping("/unsubscribe")
    public ResponseEntity<?> unsubscribe(@RequestBody SubscriptionDto dto) {
        notificationService.unsubscribe(dto.getEndpoint());
        return ResponseEntity.ok().build();
    }

    // テスト送信 (自分の端末に送る)
    @PostMapping("/test")
    public ResponseEntity<?> sendTestNotification(Principal principal) {
        User user = userRepository.findByUsername(principal.getName()).orElseThrow();
        notificationService.sendNotificationToUser(user, "これはテスト通知です！");
        return ResponseEntity.ok().build();
    }
}