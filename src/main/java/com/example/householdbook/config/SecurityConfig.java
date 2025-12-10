package com.example.householdbook.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            // CSRF無効化 (React等のSPAではCookie周りの設定が複雑になるため、開発段階では無効化が一般的)
            .csrf(csrf -> csrf.disable())
            
            // CORS設定の適用
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            
            // アクセス権限の設定
            .authorizeHttpRequests(auth -> auth
            	.requestMatchers("/error").permitAll() 
                .requestMatchers("/api/auth/**").permitAll() // ログイン・登録は誰でもOK
                .anyRequest().authenticated()               // それ以外は認証が必要
            )
            
            // ログイン設定 (JSONでやり取りするためカスタマイズ)
            .formLogin(login -> login
                .loginProcessingUrl("/api/auth/login") // ReactからPOSTするURL
                .usernameParameter("username")
                .passwordParameter("password")
                // 成功時の処理: 200 OK を返す
                .successHandler((req, res, auth) -> res.setStatus(HttpStatus.OK.value()))
                // 失敗時の処理: 401 Unauthorized を返す
                .failureHandler((req, res, exc) -> res.setStatus(HttpStatus.UNAUTHORIZED.value()))
            )
            
            // ログアウト設定
            .logout(logout -> logout
                .logoutUrl("/api/auth/logout")
                .logoutSuccessHandler((req, res, auth) -> res.setStatus(HttpStatus.OK.value()))
                .invalidateHttpSession(true)
                .deleteCookies("JSESSIONID")
            )
            
            // 未認証時のレスポンス (ログインページへのリダイレクトではなく401を返す)
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED))
            );

        return http.build();
    }

    // パスワードエンコーダー (BCrypt)
    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // 認証マネージャー
    @Bean
    AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    // CORS設定 (React:5173 からのアクセスを許可)
    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("http://localhost:5173")); // フロントエンドのURL
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true); // Cookie(セッション)を許可

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}