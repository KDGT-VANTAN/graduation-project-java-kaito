package com.example.Weather.repository;

import com.example.Weather.entity.Comment;
import com.example.Weather.entity.Post;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {

    // 投稿のコメント一覧
    Page<Comment> findByPostOrderByCreatedAtDesc(Post post, Pageable pageable);

    // 投稿のコメント数
    long countByPost(Post post);
}
