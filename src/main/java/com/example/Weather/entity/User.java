package com.example.Weather.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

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

    // 追加項目（要件）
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

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
