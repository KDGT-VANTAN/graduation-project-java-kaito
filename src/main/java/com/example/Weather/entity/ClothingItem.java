package com.example.Weather.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.ToString;
import lombok.EqualsAndHashCode;
import java.time.LocalDateTime;
import java.util.Set;

@Data
@Entity
@Table(name = "clothing_items")
public class ClothingItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private User user;

    @Column(nullable = false)
    private String type; // Tシャツ, パーカー, コート, ズボン 等

    @Column(nullable = false)
    private String size; // S, M, L, XL, Free 等

    @Column(name = "image_url", columnDefinition = "TEXT")
    private String imageUrl; // 服の画像URL

    private String color; // AIで解析された色
    private String styleDescription; // AIによる詳細説明

    @ElementCollection
    @CollectionTable(name = "clothing_item_scenes", joinColumns = @JoinColumn(name = "clothing_item_id"))
    @Column(name = "scene")
    private Set<String> scenes; // 通勤・通学, デート, アウトドア 等

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
