package com.example.Weather.dto.weather;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 天気APIから取得するデータ
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WeatherData {
    private Double temperature; // 気温 (℃) - 平均気温
    private Double maxTemperature; // 最高気温 (℃)
    private Double minTemperature; // 最低気温 (℃)
    private Double humidity; // 湿度 (%)
    private Double windSpeed; // 風速 (m/s)
    private String weatherCondition; // 天候状態 (clear, rain, snow, etc.)
    private Integer precipProbability; // 降水確率 (%)
    private Integer uvIndex; // UV指数
    private String dateTime; // 日時
    private String scene; // シーン (frontend uses payload spread)
}
