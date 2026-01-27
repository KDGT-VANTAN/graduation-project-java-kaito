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

import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Gemini AIを利用したメッセージ生成および画像解析サービス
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
     * 画像を解析して色と詳細説明を取得
     */
    public Map<String, String> analyzeImage(byte[] imageBytes, String mimeType) {
        try {
            String base64Image = Base64.getEncoder().encodeToString(imageBytes);

            Map<String, Object> requestBody = new HashMap<>();
            Map<String, Object> content = new HashMap<>();
            
            Map<String, String> textPart = new HashMap<>();
            textPart.put("text", "この衣類画像を解析して、以下のJSON形式でのみ答えてください。説明は日本語で簡潔にお願いします。 " +
                         "{\"color\": \"主な色\", \"description\": \"アイテムの特徴、素材感、スタイル（カジュアル・フォーマル等）\"}");
            
            Map<String, Object> imagePart = new HashMap<>();
            Map<String, String> inlineData = new HashMap<>();
            inlineData.put("mime_type", mimeType != null ? mimeType : "image/jpeg");
            inlineData.put("data", base64Image);
            imagePart.put("inline_data", inlineData);

            content.put("parts", List.of(textPart, imagePart));
            requestBody.put("contents", List.of(content));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

            String urlWithKey = apiUrl + "?key=" + apiKey;
            
            log.info("Gemini AIに画像解析リクエストを送信中...");
            Map<String, Object> response = restTemplate.postForObject(urlWithKey, entity, Map.class);
            
            if (response != null) {
                log.info("Gemini AIからのレスポンスを受信しました");
                if (response.containsKey("candidates")) {
                    List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
                    if (!candidates.isEmpty()) {
                        Map<String, Object> candidate = candidates.get(0);
                        Map<String, Object> responseContent = (Map<String, Object>) candidate.get("content");
                        List<Map<String, Object>> parts = (List<Map<String, Object>>) responseContent.get("parts");
                        if (!parts.isEmpty()) {
                            String jsonResponse = String.valueOf(parts.get(0).get("text")).trim();
                            log.debug("解析結果の生テキスト: {}", jsonResponse);
                            return parseJsonResponse(jsonResponse);
                        }
                    }
                }
                log.warn("Gemini AIのレスポンスに期待されるデータが含まれていません: {}", response);
            }
        } catch (org.springframework.web.client.HttpClientErrorException e) {
            log.error("Gemini APIエラー (HTTP {}): {}", e.getStatusCode(), e.getResponseBodyAsString());
        } catch (Exception e) {
            log.error("画像解析中に予期せぬエラーが発生しました", e);
        }
        return Map.of("color", "不明", "description", "解析不可");
    }

    private Map<String, String> parseJsonResponse(String json) {
        // AIがマークダウン形式(```json ...)で返してくる場合があるため除去
        String cleaned = json.replaceAll("```json|```", "").trim();
        Map<String, String> result = new HashMap<>();
        try {
            // 簡易的なパース（正規表現だともう少し安全）
            result.put("color", extractValue(cleaned, "color"));
            result.put("description", extractValue(cleaned, "description"));
            
            log.info("パース結果: color={}, description={}", result.get("color"), result.get("description"));
        } catch (Exception e) {
            log.warn("JSONパースに失敗しました: {}", cleaned);
            result.put("color", "解析失敗");
            result.put("description", "JSON形式が正しくありませんでした");
        }
        return result;
    }

    private String extractValue(String json, String key) {
        try {
            // "key": "value" の形式からvalueを抽出する簡易ロジック
            String searchKey = "\"" + key + "\"";
            int keyIndex = json.indexOf(searchKey);
            if (keyIndex == -1) return "不明";

            int colonIndex = json.indexOf(":", keyIndex);
            if (colonIndex == -1) return "不明";

            int startQuote = json.indexOf("\"", colonIndex);
            if (startQuote == -1) return "不明";

            int endQuote = json.indexOf("\"", startQuote + 1);
            if (endQuote == -1) return "不明";

            return json.substring(startQuote + 1, endQuote);
        } catch (Exception e) {
            return "抽出失敗";
        }
    }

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
