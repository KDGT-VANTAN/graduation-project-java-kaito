package com.example.Weather.controller;

import com.example.Weather.dto.FollowRequest;
import com.example.Weather.dto.UserResponse;
import com.example.Weather.service.FollowService;
import com.example.Weather.service.UserService;
import com.example.Weather.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;

import java.util.List;

@RestController
@RequestMapping("/api/follows")
@RequiredArgsConstructor
public class FollowController {

    private final FollowService followService;
    private final UserService userService;

    /**
     * ユーザーをフォロー
     */
    @PostMapping
    public ResponseEntity<Void> followUser(
            @RequestBody FollowRequest request,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserByIdEntity(userId);
        followService.followUser(user, request.getFollowingUserId());
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    /**
     * ユーザーをアンフォロー
     */
    @DeleteMapping
    public ResponseEntity<Void> unfollowUser(
            @RequestParam Long followingUserId,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserByIdEntity(userId);
        followService.unfollowUser(user, followingUserId);
        return ResponseEntity.noContent().build();
    }

    /**
     * フォロー関係をチェック
     */
    @GetMapping("/check")
    public ResponseEntity<Boolean> isFollowing(
            @RequestParam Long followingUserId,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserByIdEntity(userId);
        boolean isFollowing = followService.isFollowing(user, followingUserId);
        return ResponseEntity.ok(isFollowing);
    }

    /**
     * フォロワー数を取得
     */
    @GetMapping("/followers/count")
    public ResponseEntity<Long> getFollowerCount(@RequestParam Long userId) {
        System.out.println("📊 FollowController: getFollowerCount for userId=" + userId);
        long count = followService.getFollowerCount(userId);
        System.out.println("📊 FollowController: count=" + count);
        return ResponseEntity.ok(count);
    }

    /**
     * フォロー数を取得
     */
    @GetMapping("/following/count")
    public ResponseEntity<Long> getFollowingCount(@RequestParam Long userId) {
        System.out.println("📊 FollowController: getFollowingCount for userId=" + userId);
        long count = followService.getFollowingCount(userId);
        System.out.println("📊 FollowController: count=" + count);
        return ResponseEntity.ok(count);
    }

    /**
     * フォロワー一覧を取得
     */
    @GetMapping("/followers")
    public ResponseEntity<List<UserResponse>> getFollowers(@RequestParam Long userId) {
        return ResponseEntity.ok(followService.getFollowers(userId));
    }

    /**
     * フォロー中一覧を取得
     */
    @GetMapping("/following")
    public ResponseEntity<List<UserResponse>> getFollowing(@RequestParam Long userId) {
        return ResponseEntity.ok(followService.getFollowing(userId));
    }
}
