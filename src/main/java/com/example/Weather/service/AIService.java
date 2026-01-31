package com.example.Weather.service;

import com.example.Weather.dto.ClothingItemResponse;
import com.example.Weather.dto.weather.WeatherData;
import com.example.Weather.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Gemini AIを利用したメッセージ生成サービス
 */
@Slf4j
@Service
@RequiredArgsConstructor
@SuppressWarnings({"unchecked", "null"})
public class AIService {

    private final RestTemplate restTemplate;

    @Value("${google.ai.api.key}")
    private String apiKey;

    @Value("${google.ai.api.url}")
    private String apiUrl;

    /**
     * 今日の天気に基づいた服装アドバイスを生成する
     */
    public String generateClothingRecommendation(WeatherData weather, User user, List<ClothingItemResponse> closetItems) {
        try {
            String prompt = constructCoordinationPrompt(weather, user, closetItems);
            
            Map<String, Object> requestBody = new HashMap<>();
            Map<String, Object> content = new HashMap<>();
            Map<String, String> part = new HashMap<>();
            part.put("text", prompt);
            content.put("parts", List.of(part));
            requestBody.put("contents", List.of(content));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

            String urlWithKey = apiUrl + "?key=" + apiKey;
            
            log.info("Gemini AIにアドバイス生リクエストを送信中...");
            Map<String, Object> response = restTemplate.postForObject(urlWithKey, entity, Map.class);

            if (response != null && response.containsKey("candidates")) {
                List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
                if (!candidates.isEmpty()) {
                    Map<String, Object> candidate = candidates.get(0);
                    Map<String, Object> responseContent = (Map<String, Object>) candidate.get("content");
                    List<Map<String, Object>> parts = (List<Map<String, Object>>) responseContent.get("parts");
                    if (!parts.isEmpty()) {
                        return String.valueOf(parts.get(0).get("text")).trim();
                    }
                }
            }
        } catch (org.springframework.web.client.HttpClientErrorException e) {
            log.error("Gemini APIエラー (HTTP {}): {}", e.getStatusCode(), e.getResponseBodyAsString());
        } catch (Exception e) {
            log.error("AIアドバイス生成中にエラーが発生しました", e);
        }
        return "AIアドバイスの生成に失敗しました。";
    }

    private String constructCoordinationPrompt(WeatherData weather, User user, List<ClothingItemResponse> closetItems) {
        StringBuilder sb = new StringBuilder();
        sb.append("あなたは優秀なAIスタイリストです。");
        sb.append("今日の天気とユーザーのクローゼットにある服を分析し、最適な服装アドバイス（70文字程度）を提案してください。");
        
        sb.append("\n\n【今日の天気】");
        sb.append("\n気温: ").append(weather.getTemperature()).append("度");
        sb.append("\n天候: ").append(translateCondition(weather.getWeatherCondition()));
        
        if (closetItems != null && !closetItems.isEmpty()) {
            sb.append("\n\n【ユーザーのクローゼットにある服の種類】");
            String types = closetItems.stream()
                    .map(ClothingItemResponse::getType)
                    .distinct()
                    .collect(Collectors.joining(", "));
            sb.append("\n").append(types);
        }

        sb.append("\n\n【出力ルール】");
        sb.append("\n親しみやすい口調で、短くアドバイスしてください。装飾記号などは使わず、テキストのみで出力してください。");
        
        return sb.toString();
    }

    private String translateCondition(String condition) {
        if (condition == null) return "不明";
        String cond = condition.toLowerCase();
        if (cond.contains("clear")) return "快晴";
        if (cond.contains("cloud")) return "曇り";
        if (cond.contains("rain")) return "雨";
        if (cond.contains("drizzle")) return "小雨";
        if (cond.contains("snow")) return "雪";
        if (cond.contains("thunderstorm")) return "雷雨";
        if (cond.contains("mist") || cond.contains("fog") || cond.contains("haze")) return "霧";
        return condition;
    }
}
