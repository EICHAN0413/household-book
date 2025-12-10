package com.example.householdbook.service;

import java.security.Security;
import java.util.List;

import org.bouncycastle.jce.provider.BouncyCastleProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.householdbook.entity.PushSubscription;
import com.example.householdbook.entity.User;
import com.example.householdbook.repository.PushSubscriptionRepository;

import jakarta.annotation.PostConstruct;
import nl.martijndwars.webpush.Notification;
import nl.martijndwars.webpush.PushService;

@Service
@Transactional
public class NotificationService {

    @Value("${vapid.public.key}")
    private String publicKey;

    @Value("${vapid.private.key}")
    private String privateKey;

    @Value("${vapid.subject}")
    private String subject;

    private PushService pushService;
    private final PushSubscriptionRepository subscriptionRepository;

    public NotificationService(PushSubscriptionRepository subscriptionRepository) {
        this.subscriptionRepository = subscriptionRepository;
    }

    @PostConstruct
    public void init() throws Exception {
        // 暗号化プロバイダを追加
        if (Security.getProvider(BouncyCastleProvider.PROVIDER_NAME) == null) {
            Security.addProvider(new BouncyCastleProvider());
        }
        // PushServiceの初期化
        pushService = new PushService(publicKey, privateKey, subject);
    }

    // 購読情報を保存
    public void subscribe(User user, String endpoint, String p256dh, String auth) {
        // 重複登録防止
        if (subscriptionRepository.findByEndpoint(endpoint).isEmpty()) {
            PushSubscription sub = new PushSubscription(user, endpoint, p256dh, auth);
            subscriptionRepository.save(sub);
        }
    }
    
    //  購読解除
    public void unsubscribe(String endpoint) {
        subscriptionRepository.findByEndpoint(endpoint).ifPresent(sub -> {
            subscriptionRepository.delete(sub);
        });
    }

    // 特定ユーザーへ通知送信
    public void sendNotificationToUser(User user, String message) {
        List<PushSubscription> subscriptions = subscriptionRepository.findByUser(user);
        
        for (PushSubscription sub : subscriptions) {
            try {
                // ペイロード（JSON文字列）
                String payload = "{\"title\": \"家計簿アプリ\", \"body\": \"" + message + "\"}";
                
                Notification notification = new Notification(
                        sub.getEndpoint(),
                        sub.getP256dh(),
                        sub.getAuth(),
                        payload.getBytes("UTF-8") // 日本語対応のためUTF-8指定
                );
                pushService.send(notification);
            } catch (Exception e) {
                // 送信失敗（購読解除されている等）の場合はDBから削除
                System.err.println("Notification failed: " + e.getMessage());
                subscriptionRepository.deleteByEndpoint(sub.getEndpoint());
            }
        }
    }
}