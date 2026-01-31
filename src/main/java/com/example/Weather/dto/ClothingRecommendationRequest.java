package com.example.Weather.dto;

import lombok.Data;

@Data
public class ClothingRecommendationRequest {
    private Double latitude; // 緯度
    private Double longitude; // 経度
    private String date; // 対象日付 (yyyy-MM-dd形式、省略時は今日)
    private String scene; // シーン (通勤・通学, デート, etc)
}
