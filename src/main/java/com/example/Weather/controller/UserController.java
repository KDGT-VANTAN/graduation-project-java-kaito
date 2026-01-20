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

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PostMapping("/register")
    public User register(@RequestBody User user) {
        return userService.register(user);
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest loginRequest) {
        return userService.login(loginRequest);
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
}
