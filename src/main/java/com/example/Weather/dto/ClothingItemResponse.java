package com.example.Weather.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.Set;

@Data
public class ClothingItemResponse {
    private Long id;
    private Long userId;
    private String type;
    private String size;
    private String imageUrl;
    private String category; // 追加: カテゴリー（トップス、アウター等）
    private String color; // AI解析された色
    private String styleDescription; // AI解析された説明
    private Set<String> scenes; // シーン
    private LocalDateTime createdAt;
}
