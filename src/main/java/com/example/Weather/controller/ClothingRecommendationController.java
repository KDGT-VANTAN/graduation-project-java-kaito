package com.example.Weather.controller;

import com.example.Weather.dto.ClothingRecommendationRequest;
import com.example.Weather.dto.ClothingRecommendationResponse;
import com.example.Weather.dto.weather.WeatherData;
import com.example.Weather.dto.weather.WeatherResponse;
import com.example.Weather.dto.weather.WeatherDataDTO;
import com.example.Weather.dto.weather.ShortRangeForecast;
import com.example.Weather.entity.User;
import com.example.Weather.repository.UserRepository;
import com.example.Weather.service.ClothingRecommendationService;
import com.example.Weather.service.UserService;
import com.example.Weather.service.WeatherService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

/**
 * 服装提案コントローラー
 */
@Slf4j
@RestController
@RequestMapping("/api/clothing")
@RequiredArgsConstructor
public class ClothingRecommendationController {

    private final ClothingRecommendationService clothingRecommendationService;
    private final WeatherService weatherService;
    private final UserRepository userRepository;

    /**
     * 服装を提案
     * GET /api/clothing/recommend?latitude=35.6762&longitude=139.6503
     */
    @GetMapping("/recommend")
    public ResponseEntity<ClothingRecommendationResponse> recommendClothing(
            @RequestParam Double latitude,
            @RequestParam Double longitude,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        try {
            log.info("服装提案リクエスト: lat={}, lon={}, user={}", latitude, longitude, 
                     userDetails != null ? userDetails.getUsername() : "null");
            
            // ユーザー情報取得（認証必須）
            if (userDetails == null) {
                log.warn("認証情報がありません");
                return ResponseEntity.status(401).build();
            }
            
            User user = userRepository.findByEmail(userDetails.getUsername())
                    .orElseThrow(() -> new RuntimeException("ユーザーが見つかりません"));
            
            // ユーザープロフィールが設定されているか確認
            if (user.getTemperatureSensitivity() == null && 
                user.getActivityLevel() == null && 
                user.getBaseMetabolismLevel() == null) {
                log.warn("ユーザープロフィールが未設定です: {}", user.getEmail());
                return ResponseEntity.status(400).build();
            }
            
            // 天気情報取得
            WeatherResponse weatherResponse = weatherService.getPinpointWeather(latitude, longitude);
            if (weatherResponse == null || weatherResponse.getWxdata() == null || weatherResponse.getWxdata().isEmpty()) {
                return ResponseEntity.badRequest().build();
            }
            
            // 最初のエリアのデータを使用
            WeatherDataDTO weatherDataDTO = weatherResponse.getWxdata().get(0);
            if (weatherDataDTO.getSrf() == null || weatherDataDTO.getSrf().isEmpty()) {
                return ResponseEntity.badRequest().build();
            }
            
            // 最初の時間帯のデータを使用（現在の天気）
            ShortRangeForecast currentWeather = weatherDataDTO.getSrf().get(0);
            
            // WeatherDataに変換
            WeatherData weatherData = convertToWeatherData(currentWeather);
            
            // 服装提案
            ClothingRecommendationResponse recommendation = 
                    clothingRecommendationService.recommendClothing(weatherData, user);
            
            return ResponseEntity.ok(recommendation);
            
        } catch (Exception e) {
            log.error("服装提案中にエラーが発生しました", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * 天気データを直接指定して服装を提案
     * POST /api/clothing/recommend-by-weather
     */
    @PostMapping("/recommend-by-weather")
    public ResponseEntity<ClothingRecommendationResponse> recommendClothingByWeather(
            @RequestBody WeatherData weatherData,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        try {
            log.info("天気データ指定での服装提案リクエスト: temp={}, user={}", 
                     weatherData.getTemperature(), 
                     userDetails != null ? userDetails.getUsername() : "null");
            
            // ユーザー情報取得（認証必須）
            if (userDetails == null) {
                log.warn("認証情報がありません");
                return ResponseEntity.status(401).build();
            }
            
            User user = userRepository.findByEmail(userDetails.getUsername())
                    .orElseThrow(() -> new RuntimeException("ユーザーが見つかりません"));
            
            // ユーザープロフィールが設定されているか確認
            if (user.getTemperatureSensitivity() == null && 
                user.getActivityLevel() == null && 
                user.getBaseMetabolismLevel() == null) {
                log.warn("ユーザープロフィールが未設定です: {}", user.getEmail());
                return ResponseEntity.status(400).build();
            }
            
            // 服装提案
            ClothingRecommendationResponse recommendation = 
                    clothingRecommendationService.recommendClothing(weatherData, user);
            
            return ResponseEntity.ok(recommendation);
            
        } catch (Exception e) {
            log.error("服装提案中にエラーが発生しました", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * ShortRangeForecast を WeatherData に変換
     */
    private WeatherData convertToWeatherData(ShortRangeForecast forecast) {
        // wx (天気コード) から天候状態を判定
        String weatherCondition = determineWeatherCondition(forecast.getWx());
        
        return WeatherData.builder()
                .temperature(forecast.getTemp())
                .humidity(forecast.getRhum() != null ? forecast.getRhum().doubleValue() : null)
                .windSpeed(forecast.getWndspd())
                .weatherCondition(weatherCondition)
                .precipProbability(calculatePrecipProbability(forecast.getPrec()))
                .uvIndex(null) // ShortRangeForecastにはUV情報がないためnull
                .dateTime(forecast.getDate())
                .build();
    }

    /**
     * 天気コードから天候状態を判定
     * wx: 1=晴れ, 2=曇り, 3=雨, 4=雪など
     */
    private String determineWeatherCondition(Integer wx) {
        if (wx == null) return "unknown";
        return switch (wx) {
            case 1 -> "clear";
            case 2 -> "cloudy";
            case 3 -> "rain";
            case 4 -> "snow";
            default -> "unknown";
        };
    }

    /**
     * 降水量から降水確率を推定
     */
    private Integer calculatePrecipProbability(Double prec) {
        if (prec == null || prec == 0) return 0;
        if (prec < 1) return 30;
        if (prec < 3) return 50;
        if (prec < 10) return 70;
        return 90;
    }
}
