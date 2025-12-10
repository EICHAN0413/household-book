package com.example.householdbook.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.householdbook.entity.HouseholdTransaction;
import com.example.householdbook.entity.User;

@Repository
public interface HouseholdTransactionRepository extends JpaRepository<HouseholdTransaction, Long> {
   
	 List<HouseholdTransaction> findByUserOrderByTransactionDateDesc(User user);
	 void deleteByUser(User user);
}