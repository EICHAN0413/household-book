package com.example.householdbook.controller;

import java.net.URI;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.validation.BindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.householdbook.dto.UserRegistrationDto;
import com.example.householdbook.entity.Category;
import com.example.householdbook.entity.User;
import com.example.householdbook.entity.VerificationToken;
import com.example.householdbook.repository.CategoryRepository;
import com.example.householdbook.repository.UserRepository;
import com.example.householdbook.repository.VerificationTokenRepository;
import com.example.householdbook.service.EmailService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

	private final UserRepository userRepository;
	private final CategoryRepository categoryRepository;
    private final VerificationTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    @Value("${app.frontend.url}")
    private String frontendUrl;

    // ユーザー登録
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody @Valid UserRegistrationDto dto, BindingResult result) {
        
        // バリデーションエラー（入力形式のミス）がある場合
        if (result.hasErrors()) {
            Map<String, String> errors = new HashMap<>();
            for (FieldError error : result.getFieldErrors()) {
                errors.put(error.getField(), error.getDefaultMessage());
            }
            // 400 Bad Request と共にエラーマップを返す
            return ResponseEntity.badRequest().body(errors);
        }

        // ユーザー名の重複チェック
        if (userRepository.findByUsername(dto.getUsername()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("username", "このユーザー名は既に使用されています"));
        }

        // 正常時の処理
        User user = new User();
        user.setUsername(dto.getUsername());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setEmail(dto.getEmail());
        user.setRole("USER");
        user.setEnabled(false);
        userRepository.save(user);
        
     // ▼▼▼ デフォルトカテゴリの登録 ▼▼▼
        String[] defaultCategories = {"食費", "交通費", "光熱費", "通信費", "趣味・娯楽", "給与", "その他"};
        for (String catName : defaultCategories) {
            categoryRepository.save(new Category(catName, user));
        }

        // トークン生成とメール送信
        VerificationToken token = new VerificationToken(user);
        tokenRepository.save(token);

        try {
            emailService.sendVerificationEmail(user.getEmail(), token.getToken());
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("メール送信に失敗しました");
        }

        // 成功時は単純なメッセージ（またはJSON）を返す
        return ResponseEntity.status(HttpStatus.CREATED).body("Registration successful");
    }

    // メール認証リンクの受け皿
    @GetMapping("/verify")
    public ResponseEntity<Void> verifyEmail(@RequestParam("token") String token) {
        VerificationToken verificationToken = tokenRepository.findByToken(token)
                .orElse(null);

        // トークンが無効な場合 -> エラー付きでログイン画面へ
        if (verificationToken == null) {
            return ResponseEntity.status(HttpStatus.FOUND)
                    .location(URI.create(frontendUrl + "/login?error=invalid_token"))
                    .build();
        }

        // 期限切れの場合 -> エラー付きでログイン画面へ
        if (verificationToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            return ResponseEntity.status(HttpStatus.FOUND)
                    .location(URI.create(frontendUrl + "/login?error=expired"))
                    .build();
        }

        // 成功処理
        User user = verificationToken.getUser();
        user.setEnabled(true);
        userRepository.save(user);
        tokenRepository.delete(verificationToken);

        // 成功パラメータ付きでログイン画面へリダイレクト (302 Found)
        return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(frontendUrl + "/login?verified=true"))
                .build();
    }

    // 現在のログイン状態確認 (フロントエンドでのチェック用)
    @GetMapping("/status")
    public ResponseEntity<String> getStatus() {
    	
        return new ResponseEntity<>("Authenticated", HttpStatus.OK);
    }
}