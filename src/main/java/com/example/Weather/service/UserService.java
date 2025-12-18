package com.example.Weather.service;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import lombok.RequiredArgsConstructor;
import com.example.Weather.entity.User;
import com.example.Weather.repository.UserRepository;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public User register(User user) {

        // メール重複チェック
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("このメールアドレスは既に登録されています");
        }

        // パスワードハッシュ化
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // ローカル認証
        user.setProvider("local");

        // 作成日時・更新日時
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());

        return userRepository.save(user);
    }
}
