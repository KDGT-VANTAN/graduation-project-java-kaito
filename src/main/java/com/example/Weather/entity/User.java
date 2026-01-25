package com.example.Weather.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.ToString;
import lombok.EqualsAndHashCode;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Entity
@Table(name = "users") // ← テーブル名
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    private String iconUrl;       // アイコンURL
    private String nickname;      // ニックネーム
    private LocalDate birthday;   // 誕生年月
    private Integer height;       // 身長
    private String gender;        // 性別

    // 服装提案用フィールド（Phase 1: MVP）
    private Integer temperatureSensitivity; // 温度感受性 (-5〜+5: 負=寒がり、正=暑がり)
    private String activityLevel;  // 活動レベル (SEDENTARY, LIGHT, MODERATE, ACTIVE)
    private String stylePreference; // スタイル設定 (CASUAL, FORMAL, SPORTY, MINIMAL)
    private String clothingSize;   // 服のサイズ (S, M, L, XL等)
    private Integer baseMetabolismLevel; // 基礎代謝レベル (1-5)
    // preferredColors と dislikedMaterials は別テーブルで管理（Phase 2で実装）

    // 認証プロバイダ（メール or Google or Facebook）
    private String provider;

    // リレーションシップ
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Post> posts;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Comment> comments;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Like> likes;

    @OneToMany(mappedBy = "follower", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Follow> following;

    @OneToMany(mappedBy = "following", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Follow> followers;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
