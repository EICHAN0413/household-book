package com.example.householdbook.dto;

import java.util.Base64;

import com.example.householdbook.entity.User;

import lombok.Data;

@Data
public class UserResponseDto {
    private String username;
    private String email;
    private String avatarBase64;

    public UserResponseDto(User user) {
        this.username = user.getUsername();
        this.email = user.getEmail();
        if (user.getAvatarImage() != null) {
            // バイト配列をBase64文字列に変換して、imgタグで使える形式にする
            this.avatarBase64 = "data:image/jpeg;base64," + Base64.getEncoder().encodeToString(user.getAvatarImage());
        }
    }
}