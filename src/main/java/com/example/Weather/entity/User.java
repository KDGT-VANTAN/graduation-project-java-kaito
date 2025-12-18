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
    private String location;      // 現在地

    // 認証プロバイダ（メール or Google or Facebook）
    private String provider;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
