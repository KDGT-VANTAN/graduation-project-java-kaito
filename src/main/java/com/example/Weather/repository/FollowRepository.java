package com.example.Weather.repository;

import com.example.Weather.entity.Follow;
import com.example.Weather.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;

@Repository
public interface FollowRepository extends JpaRepository<Follow, Long> {

    // フォロー関係の確認
    Optional<Follow> findByFollowerAndFollowing(User follower, User following);

    // フォロワー数
    long countByFollowing(User user);

    // フォロー数
    long countByFollower(User user);

    // フォローを削除
    void deleteByFollowerAndFollowing(User follower, User following);

    // フォロワーの一覧
    List<Follow> findByFollowing(User user);

    // フォロー中のユーザー一覧
    List<Follow> findByFollower(User user);

    // ページネーション対応
    Page<Follow> findByFollowingOrderByCreatedAtDesc(User user, Pageable pageable);
    Page<Follow> findByFollowerOrderByCreatedAtDesc(User user, Pageable pageable);
}
