package com.example.Weather.controller;

import com.example.Weather.service.LikeService;
import com.example.Weather.service.UserService;
import com.example.Weather.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/likes")
@RequiredArgsConstructor
public class LikeController {

    private final LikeService likeService;
    private final UserService userService;

    /**
     * いいねを追加
     */
    @PostMapping
    public ResponseEntity<Void> addLike(
            @RequestParam Long postId,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserByIdEntity(userId);
        likeService.addLike(postId, user);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    /**
     * いいねを削除
     */
    @DeleteMapping
    public ResponseEntity<Void> removeLike(
            @RequestParam Long postId,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserByIdEntity(userId);
        likeService.removeLike(postId, user);
        return ResponseEntity.noContent().build();
    }

    /**
     * いいねしているかチェック
     */
    @GetMapping("/check")
    public ResponseEntity<Boolean> isLiked(
            @RequestParam Long postId,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserByIdEntity(userId);
        boolean isLiked = likeService.isLiked(postId, user);
        return ResponseEntity.ok(isLiked);
    }

    /**
     * いいね数を取得
     */
    @GetMapping("/count")
    public ResponseEntity<Long> getLikeCount(@RequestParam Long postId) {
        long count = likeService.getLikeCount(postId);
        return ResponseEntity.ok(count);
    }
}
