package com.example.Weather.service;

import com.example.Weather.dto.CommentRequest;
import com.example.Weather.dto.CommentResponse;
import com.example.Weather.entity.Comment;
import com.example.Weather.entity.Post;
import com.example.Weather.entity.User;
import com.example.Weather.repository.CommentRepository;
import com.example.Weather.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class CommentService {

    private final CommentRepository commentRepository;
    private final PostRepository postRepository;

    /**
     * コメントを作成
     */
    public CommentResponse createComment(Long postId, User user, CommentRequest request) {
        Post post = postRepository.findById((long) postId)
                .orElseThrow(() -> new IllegalArgumentException("投稿が見つかりません"));

        Comment comment = new Comment();
        comment.setPost(post);
        comment.setUser(user);
        comment.setContent(request.getContent());

        Comment savedComment = commentRepository.save(comment);

        // 投稿のコメント数を更新
        post.setCommentCount(post.getCommentCount() + 1);
        postRepository.save(post);

        return convertToResponse(savedComment);
    }

    /**
     * コメントを削除
     */
    public void deleteComment(Long commentId, User user) {
        Comment comment = commentRepository.findById((long) commentId)
                .orElseThrow(() -> new IllegalArgumentException("コメントが見つかりません"));

        if (!comment.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("このコメントを削除する権限がありません");
        }

        Post post = comment.getPost();
        post.setCommentCount(Math.max(0, post.getCommentCount() - 1));
        postRepository.save(post);

        commentRepository.delete(comment);
    }

    /**
     * 投稿のコメント一覧を取得
     */
    @Transactional(readOnly = true)
    public Page<CommentResponse> getCommentsByPost(Long postId, Pageable pageable) {
        Post post = postRepository.findById((long) postId)
                .orElseThrow(() -> new IllegalArgumentException("投稿が見つかりません"));

        Page<Comment> comments = commentRepository.findByPostOrderByCreatedAtDesc(post, pageable);
        return convertToResponsePage(comments);
    }

    /**
     * Comment を CommentResponse に変換
     */
    private CommentResponse convertToResponse(Comment comment) {
        CommentResponse response = new CommentResponse();
        response.setId(comment.getId());
        response.setPostId(comment.getPost().getId());
        response.setUserId(comment.getUser().getId());
        response.setNickname(comment.getUser().getNickname());
        response.setUserIconUrl(comment.getUser().getIconUrl());
        response.setContent(comment.getContent());
        response.setCreatedAt(comment.getCreatedAt());
        response.setUpdatedAt(comment.getUpdatedAt());
        return response;
    }

    /**
     * Page<Comment> を Page<CommentResponse> に変換
     */
    private Page<CommentResponse> convertToResponsePage(Page<Comment> commentPage) {
        List<CommentResponse> responses = commentPage.getContent().stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());

        return new PageImpl<>(responses, commentPage.getPageable(), commentPage.getTotalElements());
    }
}
