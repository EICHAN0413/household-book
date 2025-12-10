package com.example.householdbook.controller;

import java.security.Principal;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication; // 追加
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.householdbook.dto.PasswordChangeDto;
import com.example.householdbook.dto.UserResponseDto;
import com.example.householdbook.dto.UsernameChangeDto;
import com.example.householdbook.entity.User;
import com.example.householdbook.repository.CategoryRepository;
import com.example.householdbook.repository.HouseholdTransactionRepository;
import com.example.householdbook.repository.PasswordResetTokenRepository;
import com.example.householdbook.repository.UserRepository;
import com.example.householdbook.repository.VerificationTokenRepository;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final HouseholdTransactionRepository transactionRepository;
	private final CategoryRepository categoryRepository;
	private final VerificationTokenRepository verificationTokenRepository;
	private final PasswordResetTokenRepository passwordResetTokenRepository;

	// 自分の情報を取得
	@GetMapping("/me")
	public ResponseEntity<UserResponseDto> getMyProfile(Principal principal) {
		User user = userRepository.findByUsername(principal.getName()).orElseThrow();
		return ResponseEntity.ok(new UserResponseDto(user));
	}

	// ユーザー名の変更
	@PatchMapping("/username")
	public ResponseEntity<?> changeUsername(@RequestBody @Valid UsernameChangeDto dto, Principal principal) {
		User user = userRepository.findByUsername(principal.getName()).orElseThrow();

		// 重複チェック
		if (userRepository.findByUsername(dto.getNewUsername()).isPresent()) {
			return ResponseEntity.badRequest().body("This username is already taken.");
		}

		user.setUsername(dto.getNewUsername());
		userRepository.save(user);

		// 現在の認証情報を取得
        Authentication currentAuth = SecurityContextHolder.getContext().getAuthentication();

        // 新しいユーザー名を持つ UserDetails を作成
        UserDetails newUserDetails = org.springframework.security.core.userdetails.User
                .withUsername(user.getUsername())
                .password(user.getPassword())
                .roles(user.getRole())
                .build();

        // 新しい Authentication トークンを作成
        Authentication newAuth = new UsernamePasswordAuthenticationToken(
                newUserDetails,
                currentAuth.getCredentials(),
                newUserDetails.getAuthorities()
        );

        // セキュリティコンテキスト にセット
        SecurityContextHolder.getContext().setAuthentication(newAuth);

		return ResponseEntity.ok("Username updated successfully.");
	}

	// アカウント削除
	@DeleteMapping("/me")
	@Transactional // 途中で失敗したらロールバックするように追加
	public ResponseEntity<?> deleteAccount(Principal principal) {
		User user = userRepository.findByUsername(principal.getName())
				.orElseThrow(() -> new RuntimeException("User not found"));

		// 関連データの削除
		transactionRepository.deleteByUser(user);
		categoryRepository.deleteByUser(user);
		verificationTokenRepository.deleteByUser(user);
		passwordResetTokenRepository.deleteByUser(user);

		// ユーザー本体の削除
		userRepository.delete(user);

		return ResponseEntity.ok("Account deleted successfully.");
	}

	@PatchMapping("/password")
	public ResponseEntity<?> changePassword(@RequestBody @Valid PasswordChangeDto dto, Principal principal) {
		String username = principal.getName();
		User user = userRepository.findByUsername(username)
				.orElseThrow(() -> new RuntimeException("User not found"));

		// 現在のパスワードが合っているか確認
		if (!passwordEncoder.matches(dto.getCurrentPassword(), user.getPassword())) {
			return ResponseEntity.status(HttpStatus.BAD_REQUEST)
					.body(Map.of("currentPassword", "現在のパスワードが間違っています"));
		}

		// 新しいパスワードをハッシュ化して保存
		user.setPassword(passwordEncoder.encode(dto.getNewPassword()));
		userRepository.save(user);

		return ResponseEntity.ok("Password changed successfully");
	}
	
	@PostMapping("/avatar")
    public ResponseEntity<?> uploadAvatar(@RequestParam("file") MultipartFile file, Principal principal) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body("File is empty");
        }

        try {
            User user = userRepository.findByUsername(principal.getName()).orElseThrow();
            
            // 画像データをバイト配列として保存
            user.setAvatarImage(file.getBytes());
            userRepository.save(user);
            
            return ResponseEntity.ok("Avatar updated successfully");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Failed to upload avatar");
        }
    }
}