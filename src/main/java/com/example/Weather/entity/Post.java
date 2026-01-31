package com.example.Weather.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;
import lombok.EqualsAndHashCode;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.util.List;
import java.util.ArrayList;

@Data
@Entity
@Table(name = "posts")
@NoArgsConstructor
@AllArgsConstructor
public class Post {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private User user;

    // 関連データを一括削除するためにカスケード設定を追加
    @OneToMany(mappedBy = "post", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Comment> comments = new ArrayList<>();

    @OneToMany(mappedBy = "post", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Like> likes = new ArrayList<>();

    // コーデ情報
    @Column(nullable = false, columnDefinition = "TEXT")
    private String imageUrl;

    // 着用情報
    @Column(nullable = false)
    private LocalDate wearDate; // 着用日時

    private Double latitude; // 着用地域（緯度）
    private Double longitude; // 着用地域（経度）
    private String locationName; // 地域名

    // 天気情報（自動取得）
    private Integer temperature; // 気温（℃）
    private String weatherCondition; // 天気状態（晴れ、曇り、雨等）
    private Integer humidity; // 湿度（%）
    private Integer windSpeed; // 風速

    // テキスト情報
    @Column(length = 1000)
    private String description; // コメント・説明文

    // カテゴリ
    private String category; // カテゴリ（通勤・通学、デート、アウトドア等）

    // いいね数（キャッシュ用）
    @Column(columnDefinition = "INTEGER DEFAULT 0")
    private Integer likeCount = 0;

    // コメント数（キャッシュ用）
    @Column(columnDefinition = "INTEGER DEFAULT 0")
    private Integer commentCount = 0;

    // 1日1回投稿制限用
    @Column(nullable = false)
    private LocalDate postDate; // 投稿日（UTC）

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        postDate = LocalDate.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
