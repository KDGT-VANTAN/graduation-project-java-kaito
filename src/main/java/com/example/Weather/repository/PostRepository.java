package com.example.Weather.repository;

import com.example.Weather.entity.Post;
import com.example.Weather.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface PostRepository extends JpaRepository<Post, Long> {

    // 新着順
    Page<Post> findAllByOrderByCreatedAtDesc(Pageable pageable);

    // 今日の投稿のみ取得
    Page<Post> findByPostDateOrderByCreatedAtDesc(LocalDate postDate, Pageable pageable);

    // 人気順（いいね数）
    Page<Post> findAllByOrderByLikeCountDescCreatedAtDesc(Pageable pageable);

    // 人気順（今日のみ）
    @Query("SELECT p FROM Post p WHERE p.postDate = :postDate " +
           "ORDER BY p.likeCount DESC, p.createdAt DESC")
    Page<Post> findPopularToday(@Param("postDate") LocalDate postDate, Pageable pageable);

    // ユーザーの投稿一覧
    Page<Post> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);

    // 地域フィルター
    Page<Post> findByLocationNameOrderByCreatedAtDesc(String locationName, Pageable pageable);

    // 天気フィルター
    Page<Post> findByWeatherConditionOrderByCreatedAtDesc(String weatherCondition, Pageable pageable);

    // カテゴリフィルター
    Page<Post> findByCategoryOrderByCreatedAtDesc(String category, Pageable pageable);

    // 複合フィルター
    @Query("SELECT p FROM Post p WHERE " +
           "(:locationName IS NULL OR p.locationName = :locationName) AND " +
           "(:weatherCondition IS NULL OR p.weatherCondition = :weatherCondition) AND " +
           "(:category IS NULL OR p.category = :category) " +
           "ORDER BY p.createdAt DESC")
    Page<Post> findWithFilters(
        @Param("locationName") String locationName,
        @Param("weatherCondition") String weatherCondition,
        @Param("category") String category,
        Pageable pageable
    );

    // 気温範囲で検索（類似天気）
    @Query("SELECT p FROM Post p WHERE " +
           "p.temperature >= :minTemp AND p.temperature <= :maxTemp " +
           "ORDER BY p.createdAt DESC")
    Page<Post> findByTemperatureRange(
        @Param("minTemp") Integer minTemp,
        @Param("maxTemp") Integer maxTemp,
        Pageable pageable
    );

    // 1日1回投稿制限チェック
    boolean existsByUserAndPostDate(User user, LocalDate postDate);

    // 特定日付の投稿検索
    List<Post> findByUserAndPostDate(User user, LocalDate postDate);

    // フォロワーの投稿取得
    @Query("SELECT p FROM Post p WHERE p.user IN " +
           "(SELECT f.following FROM Follow f WHERE f.follower = :user) " +
           "ORDER BY p.createdAt DESC")
    Page<Post> findFollowingUsersPosts(@Param("user") User user, Pageable pageable);

    // フォロワーの今日の投稿取得
    @Query("SELECT p FROM Post p WHERE p.user IN " +
           "(SELECT f.following FROM Follow f WHERE f.follower = :user) " +
           "AND p.postDate = :postDate " +
           "ORDER BY p.createdAt DESC")
    Page<Post> findFollowingUsersPostsToday(@Param("user") User user, @Param("postDate") LocalDate postDate, Pageable pageable);

    // キーワード検索(ユーザー名、詳細、場所) - 今日の投稿のみ
    @Query("SELECT p FROM Post p WHERE " +
           "p.postDate = :postDate AND (" +
           "(LOWER(p.user.nickname) LIKE LOWER(CONCAT('%', :keyword, '%'))) OR " +
           "(LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%'))) OR " +
           "(LOWER(p.locationName) LIKE LOWER(CONCAT('%', :keyword, '%'))))")
    Page<Post> searchByKeyword(@Param("keyword") String keyword, @Param("postDate") LocalDate postDate, Pageable pageable);
}
