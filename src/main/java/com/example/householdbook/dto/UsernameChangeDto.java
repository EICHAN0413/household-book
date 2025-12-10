package com.example.householdbook.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UsernameChangeDto {
    @NotBlank
    @Size(min = 3, max = 20)
    private String newUsername;
}