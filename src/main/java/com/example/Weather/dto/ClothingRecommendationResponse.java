package com.example.Weather.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClothingRecommendationResponse {
    // 基本情報
    private Double apparentTemperature;  // 体感温度
    private Double actualTemperature;    // 実際の気温
    private Integer confidenceScore;     // 信頼度スコア (0-100)
    
    // 服装提案
    private ClothingCategory clothing;
    
    // 天候別追加アイテム
    private List<String> additionalItems;
    
    // メッセージ
    private String message;
    private List<String> warnings;  // 注意事項（温度差が大きい等）
    
    // クローゼットからの提案
    private List<ClothingItemResponse> closetRecommendations;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ClothingCategory {
        private String category;        // 温度帯カテゴリ名
        private String outer;           // アウター
        private String top;             // トップス
        private String bottom;          // ボトムス
        private String accessories;     // 小物
        private List<String> layers;    // レイヤリング提案
    }
}
