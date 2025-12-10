package com.example.householdbook.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.householdbook.entity.Category;
import com.example.householdbook.entity.User;

public interface CategoryRepository extends JpaRepository<Category, Long> {
	
    List<Category> findByUserOrderByName(User user);
    void deleteByUser(User user);
}