package com.example.Weather.repository;

import com.example.Weather.entity.Like;
import com.example.Weather.entity.Post;
import com.example.Weather.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface LikeRepository extends JpaRepository<Like, Long> {

    // 特定ユーザーがある投稿にいいねしているかチェック
    Optional<Like> findByPostAndUser(Post post, User user);

    // いいね数を取得
    long countByPost(Post post);

    // いいねを削除
    void deleteByPostAndUser(Post post, User user);

    // ユーザーがいいねした投稿一覧
    Page<Like> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);
}
