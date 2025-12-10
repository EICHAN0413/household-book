package com.example.householdbook.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.householdbook.entity.PushSubscription;
import com.example.householdbook.entity.User;

public interface PushSubscriptionRepository extends JpaRepository<PushSubscription, Long> {
    Optional<PushSubscription> findByEndpoint(String endpoint);
    List<PushSubscription> findByUser(User user);
    void deleteByEndpoint(String endpoint);
}