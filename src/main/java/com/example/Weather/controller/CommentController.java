package com.example.Weather.controller;

import com.example.Weather.dto.CommentRequest;
import com.example.Weather.dto.CommentResponse;
import com.example.Weather.service.CommentService;
import com.example.Weather.service.UserService;
import com.example.Weather.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;
    private final UserService userService;

    /**
     * コメントを作成
     */
    @PostMapping
    public ResponseEntity<CommentResponse> createComment(
            @RequestParam Long postId,
            @RequestBody CommentRequest request,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserByIdEntity(userId);
        CommentResponse response = commentService.createComment(postId, user, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * コメントを削除
     */
    @DeleteMapping("/{commentId}")
    public ResponseEntity<Void> deleteComment(
            @PathVariable Long commentId,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserByIdEntity(userId);
        commentService.deleteComment(commentId, user);
        return ResponseEntity.noContent().build();
    }

    /**
     * 投稿のコメント一覧を取得
     */
    @GetMapping
    public ResponseEntity<Page<CommentResponse>> getCommentsByPost(
            @RequestParam Long postId,
            Pageable pageable) {
        Page<CommentResponse> response = commentService.getCommentsByPost(postId, pageable);
        return ResponseEntity.ok(response);
    }
}
