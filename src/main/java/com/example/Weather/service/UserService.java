package com.example.Weather.service;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import lombok.RequiredArgsConstructor;
import com.example.Weather.entity.User;
import com.example.Weather.repository.UserRepository;
import com.example.Weather.dto.LoginRequest;
import com.example.Weather.dto.LoginResponse;
import com.example.Weather.dto.UpdateUserRequest;
import com.example.Weather.dto.UserResponse;
import com.example.Weather.util.JwtUtil;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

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

    public LoginResponse login(LoginRequest loginRequest) {
        // メールアドレスでユーザーを検索
        User user = userRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new RuntimeException("メールアドレスまたはパスワードが正しくありません"));

        // パスワード検証
        if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            throw new RuntimeException("メールアドレスまたはパスワードが正しくありません");
        }

        // JWTトークンを生成
        String token = jwtUtil.generateToken(user.getId(), user.getEmail());

        return new LoginResponse(token, user.getNickname(), user.getEmail());
    }

    public UserResponse getUserById(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("ユーザーが見つかりません"));

        return new UserResponse(
                user.getId(),
                user.getEmail(),
                user.getNickname(),
                user.getBirthday(),
                user.getHeight(),
                user.getGender(),
                user.getLocation(),
                user.getProvider(),
                user.getCreatedAt());
    }

    public UserResponse updateUser(Long userId, UpdateUserRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("ユーザーが見つかりません"));

        // 更新可能なフィールドを更新
        if (request.getNickname() != null) {
            user.setNickname(request.getNickname());
        }
        if (request.getBirthday() != null) {
            user.setBirthday(request.getBirthday());
        }
        if (request.getHeight() != null) {
            user.setHeight(request.getHeight());
        }
        if (request.getGender() != null) {
            user.setGender(request.getGender());
        }
        if (request.getLocation() != null) {
            user.setLocation(request.getLocation());
        }

        user.setUpdatedAt(LocalDateTime.now());
        User updatedUser = userRepository.save(user);

        return new UserResponse(
                updatedUser.getId(),
                updatedUser.getEmail(),
                updatedUser.getNickname(),
                updatedUser.getBirthday(),
                updatedUser.getHeight(),
                updatedUser.getGender(),
                updatedUser.getLocation(),
                updatedUser.getProvider(),
                updatedUser.getCreatedAt());
    }
}
