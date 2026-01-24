package com.example.Weather.controller;

import com.example.Weather.dto.ClothingRecommendationResponse;
import com.example.Weather.dto.weather.WeatherData;
import com.example.Weather.dto.weather.WeatherResponse;
import com.example.Weather.dto.weather.WeatherDataDTO;
import com.example.Weather.dto.weather.ShortRangeForecast;
import com.example.Weather.entity.User;
import com.example.Weather.repository.UserRepository;
import com.example.Weather.service.ClothingRecommendationService;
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
            @RequestParam(required = false) String scene,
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
            if (weatherResponse == null || weatherResponse.getWxdata() == null
                    || weatherResponse.getWxdata().isEmpty()) {
                return ResponseEntity.badRequest().build();
            }

            // 最初のエリアのデータを使用
            WeatherDataDTO weatherDataDTO = weatherResponse.getWxdata().get(0);
            if (weatherDataDTO.getSrf() == null || weatherDataDTO.getSrf().isEmpty()) {
                return ResponseEntity.badRequest().build();
            }

            // 最初の時間帯のデータを使用（現在の天気）
            ShortRangeForecast currentWeather = weatherDataDTO.getSrf().get(0);

            // WeatherDataに変換（mrfの降水確率も考慮）
            WeatherData weatherData = convertToWeatherData(currentWeather, weatherDataDTO.getMrf());

            // 服装提案
            ClothingRecommendationResponse recommendation = clothingRecommendationService.recommendClothing(weatherData,
                    user, null);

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
            @RequestParam(required = false) String scene,
            @AuthenticationPrincipal UserDetails userDetails) {

        try {
            log.info("天気データ指定での服装提案リクエスト: temp={}, scene={}, user={}",
                    weatherData.getTemperature(),
                    scene,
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
            ClothingRecommendationResponse recommendation = clothingRecommendationService.recommendClothing(weatherData,
                    user, scene);

            return ResponseEntity.ok(recommendation);

        } catch (Exception e) {
            log.error("服装提案中にエラーが発生しました", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * ShortRangeForecast を WeatherData に変換
     */
    private WeatherData convertToWeatherData(ShortRangeForecast forecast,
            java.util.List<com.example.Weather.dto.weather.MediumRangeForecast> mrfList) {
        // wx (天気コード) から天候状態を判定
        String weatherCondition = determineWeatherCondition(forecast.getWx());

        // 当日の最高・最低気温(mrf)を取得
        Integer dailyBasePop = 0;
        Double maxTemp = null;
        Double minTemp = null;
        if (mrfList != null && !mrfList.isEmpty()) {
            dailyBasePop = mrfList.get(0).getPop();
            if (dailyBasePop == null || dailyBasePop == -99)
                dailyBasePop = 0;

            maxTemp = mrfList.get(0).getMaxtemp();
            minTemp = mrfList.get(0).getMintemp();
            if (maxTemp != null && maxTemp == -99)
                maxTemp = null;
            if (minTemp != null && minTemp == -99)
                minTemp = null;
        }

        // 降水確率の決定 (推定ロジック)
        Integer pop = (forecast.getPop() != null && forecast.getPop() != -99) ? forecast.getPop() : null;

        if (pop == null) {
            Double prec = forecast.getPrec() != null ? forecast.getPrec() : 0.0;
            Integer wx = forecast.getWx() != null ? forecast.getWx() : 100;

            if (prec > 0) {
                // 10%刻みの表示（90%または100%）に調整
                pop = (prec >= 1.0) ? 100 : 90;
            } else {
                boolean isRain = java.util.Arrays
                        .asList(102, 106, 202, 203, 206, 207, 208, 300, 301, 302, 303, 308, 309, 310, 311).contains(wx);
                boolean isSnow = java.util.Arrays.asList(103, 104, 105, 107, 108, 204, 205, 209, 210, 211, 400, 401,
                        402, 403, 405, 406, 407, 408, 409).contains(wx);

                if (isRain || isSnow) {
                    pop = Math.max(dailyBasePop, 70);
                } else if (java.util.Arrays.asList(101, 200, 201).contains(wx) || (wx >= 200 && wx < 300)) {
                    pop = dailyBasePop;
                } else if (wx == 100) {
                    pop = 0;
                } else {
                    pop = Math.min(dailyBasePop, 10);
                }
            }
        }

        return WeatherData.builder()
                .temperature(forecast.getTemp())
                .humidity(forecast.getRhum() != null ? forecast.getRhum().doubleValue() : null)
                .windSpeed(forecast.getWndspd())
                .weatherCondition(weatherCondition)
                .precipProbability(pop)
                .maxTemperature(maxTemp)
                .minTemperature(minTemp)
                .uvIndex(null)
                .dateTime(forecast.getDate())
                .build();
    }

    /**
     * 天気コードから天候状態を判定
     */
    private String determineWeatherCondition(Integer wx) {
        if (wx == null)
            return "unknown";

        boolean isRain = java.util.Arrays
                .asList(102, 106, 202, 203, 206, 207, 208, 300, 301, 302, 303, 308, 309, 310, 311).contains(wx);
        boolean isSnow = java.util.Arrays
                .asList(103, 104, 105, 107, 108, 204, 205, 209, 210, 211, 400, 401, 402, 403, 405, 406, 407, 408, 409)
                .contains(wx);

        if (isRain)
            return "rain";
        if (isSnow)
            return "snow";
        if (wx == 100)
            return "clear";
        if (wx >= 101 && wx < 300)
            return "cloudy";

        return "unknown";
    }
}
