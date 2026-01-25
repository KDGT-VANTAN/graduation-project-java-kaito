package com.example.Weather.service;

import com.example.Weather.entity.Like;
import com.example.Weather.entity.Post;
import com.example.Weather.entity.User;
import com.example.Weather.repository.LikeRepository;
import com.example.Weather.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class LikeService {

    private final LikeRepository likeRepository;
    private final PostRepository postRepository;

    /**
     * いいねを追加
     */
    public void addLike(Long postId, User user) {
        Post post = postRepository.findById((long) postId)
                .orElseThrow(() -> new IllegalArgumentException("投稿が見つかりません"));

        // 既にいいねしているかチェック
        Optional<Like> existingLike = likeRepository.findByPostAndUser(post, user);
        if (existingLike.isPresent()) {
            throw new IllegalArgumentException("既にいいねしています");
        }

        Like like = new Like();
        like.setPost(post);
        like.setUser(user);

        likeRepository.save(like);

        // 投稿のいいね数を更新
        post.setLikeCount(post.getLikeCount() + 1);
        postRepository.save(post);
    }

    /**
     * いいねを削除
     */
    public void removeLike(Long postId, User user) {
        Post post = postRepository.findById((long) postId)
                .orElseThrow(() -> new IllegalArgumentException("投稿が見つかりません"));

        likeRepository.deleteByPostAndUser(post, user);

        // 投稿のいいね数を更新
        long likeCount = likeRepository.countByPost(post);
        post.setLikeCount((int) likeCount);
        postRepository.save(post);
    }

    /**
     * いいねしているかチェック
     */
    @Transactional(readOnly = true)
    public boolean isLiked(Long postId, User user) {
        Post post = postRepository.findById((long) postId)
                .orElseThrow(() -> new IllegalArgumentException("投稿が見つかりません"));

        return likeRepository.findByPostAndUser(post, user).isPresent();
    }

    /**
     * いいね数を取得
     */
    @Transactional(readOnly = true)
    public long getLikeCount(Long postId) {
        Post post = postRepository.findById((long) postId)
                .orElseThrow(() -> new IllegalArgumentException("投稿が見つかりません"));

        return likeRepository.countByPost(post);
    }
}
