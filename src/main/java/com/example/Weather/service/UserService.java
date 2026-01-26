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
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;    private final SupabaseStorageService supabaseStorageService;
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

        return new LoginResponse(token, user.getNickname(), user.getEmail(), user.getId());
    }

    public UserResponse getUserById(@lombok.NonNull Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("ユーザーが見つかりません"));

        return convertToResponse(user);
    }

    public UserResponse getUserByEmail(@lombok.NonNull String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("ユーザーが見つかりません"));

        return convertToResponse(user);
    }

    private UserResponse convertToResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getEmail(),
                user.getNickname(),
                user.getIconUrl(),
                user.getBirthday(),
                user.getHeight(),
                user.getGender(),
                user.getProvider(),
                user.getCreatedAt(),
                user.getTemperatureSensitivity(),
                user.getActivityLevel(),
                user.getBaseMetabolismLevel(),
                user.getClothingSize(),
                user.getStylePreference());
    }

    public UserResponse updateUser(@lombok.NonNull Long userId, UpdateUserRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("ユーザーが見つかりません"));

        // 更新可能なフィールドを更新
        if (request.getNickname() != null) {
            user.setNickname(request.getNickname());
        }
        if (request.getIconUrl() != null) {
            user.setIconUrl(request.getIconUrl());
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
        if (request.getTemperatureSensitivity() != null) {
            user.setTemperatureSensitivity(request.getTemperatureSensitivity());
        }
        if (request.getActivityLevel() != null) {
            user.setActivityLevel(request.getActivityLevel());
        }
        if (request.getBaseMetabolismLevel() != null) {
            user.setBaseMetabolismLevel(request.getBaseMetabolismLevel());
        }
        if (request.getClothingSize() != null) {
            user.setClothingSize(request.getClothingSize());
        }
        if (request.getStylePreference() != null) {
            user.setStylePreference(request.getStylePreference());
        }

        user.setUpdatedAt(LocalDateTime.now());
        User updatedUser = userRepository.save(user);

        return new UserResponse(
                updatedUser.getId(),
                updatedUser.getEmail(),
                updatedUser.getNickname(),
                updatedUser.getIconUrl(),
                updatedUser.getBirthday(),
                updatedUser.getHeight(),
                updatedUser.getGender(),
                updatedUser.getProvider(),
                updatedUser.getCreatedAt(),
                updatedUser.getTemperatureSensitivity(),
                updatedUser.getActivityLevel(),
                updatedUser.getBaseMetabolismLevel(),
                updatedUser.getClothingSize(),
                updatedUser.getStylePreference());
    }

    public UserResponse updateIcon(@lombok.NonNull Long userId, MultipartFile file) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("ユーザーが見つかりません"));

        try {
            String iconUrl = supabaseStorageService.uploadIcon(
                    file.getBytes(),
                    file.getOriginalFilename(),
                    file.getContentType()
            );

            if (iconUrl != null) {
                user.setIconUrl(iconUrl);
                user.setUpdatedAt(LocalDateTime.now());
                User updatedUser = userRepository.save(user);
                return getUserById(updatedUser.getId());
            } else {
                throw new RuntimeException("画像のアップロードに失敗しました");
            }
        } catch (Exception e) {
            throw new RuntimeException("アイコンの更新中にエラーが発生しました: " + e.getMessage());
        }
    }

    /**
     * ユーザーをエンティティとして取得
     */
    public User getUserByIdEntity(@lombok.NonNull Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("ユーザーが見つかりません"));
    }
}
