package com.example.householdbook.controller;

import java.security.Principal;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.householdbook.entity.Category;
import com.example.householdbook.entity.User;
import com.example.householdbook.repository.CategoryRepository;
import com.example.householdbook.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    @GetMapping
    public List<Category> getCategories(Principal principal) {
        User user = userRepository.findByUsername(principal.getName()).orElseThrow();
        return categoryRepository.findByUserOrderByName(user);
    }

    @PostMapping
    public Category addCategory(@RequestBody Map<String, String> payload, Principal principal) {
        User user = userRepository.findByUsername(principal.getName()).orElseThrow();
        Category category = new Category(payload.get("name"), user);
        return categoryRepository.save(category);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCategory(@PathVariable Long id, Principal principal) {
        Category category = categoryRepository.findById(id).orElseThrow();
        if (!category.getUser().getUsername().equals(principal.getName())) {
            return ResponseEntity.status(403).build();
        }
        categoryRepository.delete(category);
        return ResponseEntity.ok().build();
    }
}