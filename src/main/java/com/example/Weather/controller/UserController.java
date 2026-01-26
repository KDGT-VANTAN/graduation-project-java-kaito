package com.example.Weather.controller;

import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import jakarta.servlet.http.HttpServletRequest;

import com.example.Weather.entity.User;
import com.example.Weather.service.UserService;
import com.example.Weather.dto.LoginRequest;
import com.example.Weather.dto.LoginResponse;
import com.example.Weather.dto.UpdateUserRequest;
import com.example.Weather.dto.UserResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PostMapping("/register")
    public UserResponse register(@RequestBody User user) {
        User registeredUser = userService.register(user);
        return new UserResponse(
                registeredUser.getId(),
                registeredUser.getEmail(),
                registeredUser.getNickname(),
                registeredUser.getIconUrl(),
                registeredUser.getBirthday(),
                registeredUser.getHeight(),
                registeredUser.getGender(),
                registeredUser.getProvider(),
                registeredUser.getCreatedAt(),
                registeredUser.getTemperatureSensitivity(),
                registeredUser.getActivityLevel(),
                registeredUser.getBaseMetabolismLevel(),
                registeredUser.getClothingSize(),
                registeredUser.getStylePreference());
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest loginRequest) {
        return userService.login(loginRequest);
    }

    @GetMapping("/sync")
    public UserResponse syncUser(@RequestParam String email) {
        return userService.getUserByEmail(email);
    }

    @GetMapping("/me")
    public UserResponse getCurrentUser(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            throw new RuntimeException("認証情報が見つかりません");
        }
        return userService.getUserById(userId);
    }

    @PutMapping("/me")
    public UserResponse updateCurrentUser(
            @RequestBody UpdateUserRequest updateRequest,
            HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            throw new RuntimeException("認証情報が見つかりません");
        }
        return userService.updateUser(userId, updateRequest);
    }

    @PostMapping("/me/icon")
    public ResponseEntity<UserResponse> updateIcon(
            @RequestParam("image") MultipartFile image,
            HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            throw new RuntimeException("認証情報が見つかりません");
        }
        UserResponse response = userService.updateIcon(userId, image);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public UserResponse getUserById(@PathVariable Long id) {
        System.out.println("👤 UserController: getUserById called for id=" + id);
        try {
            UserResponse resp = userService.getUserById(id);
            System.out.println("👤 UserController: getUserById returning success for id=" + id);
            return resp;
        } catch (Exception e) {
            System.err.println("❌ UserController: getUserById failed for id=" + id + ": " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
}
