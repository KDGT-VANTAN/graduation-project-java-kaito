package com.example.Weather.service;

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

/**
 * Gemini AIを利用したメッセージ生成サービス
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AIService {

    private final RestTemplate restTemplate;

    @Value("${google.ai.api.key}")
    private String apiKey;

    @Value("${google.ai.api.url}")
    private String apiUrl;

    /**
     * 天気とユーザー情報に基づいた服装アドバイスを生成
     */
    public String generateClothingAdvice(WeatherData weather, User user) {
        try {
            String prompt = constructPrompt(weather, user);
            
            Map<String, Object> requestBody = new HashMap<>();
            Map<String, Object> content = new HashMap<>();
            Map<String, String> part = new HashMap<>();
            part.put("text", prompt);
            content.put("parts", List.of(part));
            requestBody.put("contents", List.of(content));

            // 安全性の設定（任意）
            // requestBody.put("safetySettings", ...);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

            String urlWithKey = apiUrl + "?key=" + apiKey;
            
            log.info("Gemini AIにリクエストを送信中...");
            Map<String, Object> response = restTemplate.postForObject(urlWithKey, entity, Map.class);

            if (response != null && response.containsKey("candidates")) {
                List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
                if (!candidates.isEmpty()) {
                    Map<String, Object> candidate = candidates.get(0);
                    Map<String, Object> responseContent = (Map<String, Object>) candidate.get("content");
                    List<Map<String, String>> parts = (List<Map<String, String>>) responseContent.get("parts");
                    if (!parts.isEmpty()) {
                        return parts.get(0).get("text").trim();
                    }
                }
            }
            
            return "AIアドバイスの生成に失敗しました。";
        } catch (Exception e) {
            log.error("AIアドバイス生成中にエラーが発生しました", e);
            return null; // フォールバック用にnullを返す
        }
    }

    private String constructPrompt(WeatherData weather, User user) {
        StringBuilder sb = new StringBuilder();
        sb.append("あなたは親しみやすく優秀なファッションスタイリストです。");
        sb.append("以下の天気データとユーザーの特性に基づいて、今日のお出かけが楽しくなるような具体的な服装アドバイスを「60文字以内」で作成してください。");
        sb.append("\n\n【天気データ】");
        sb.append("\n気温: ").append(weather.getTemperature()).append("度");
        if (weather.getMaxTemperature() != null) sb.append("（最高: ").append(weather.getMaxTemperature()).append("度、最低: ").append(weather.getMinTemperature()).append("度）");
        sb.append("\n天候: ").append(translateCondition(weather.getWeatherCondition()));
        sb.append("\n降水確率: ").append(weather.getPrecipProbability()).append("%");
        sb.append("\n風速: ").append(weather.getWindSpeed()).append("m/s");
        
        sb.append("\n\n【ユーザー特性】");
        if (user != null) {
            if (user.getNickname() != null) sb.append("\nニックネーム: ").append(user.getNickname());
            if (user.getGender() != null) {
                String genderDisp = "male".equalsIgnoreCase(user.getGender()) ? "男性" : ("female".equalsIgnoreCase(user.getGender()) ? "女性" : "その他");
                sb.append("\n性別: ").append(genderDisp);
            }
            if (user.getTemperatureSensitivity() != null) {
                String sensitivity = user.getTemperatureSensitivity() < 0 ? "寒がり" : (user.getTemperatureSensitivity() > 0 ? "暑がり" : "標準的");
                sb.append("\n体質: ").append(sensitivity);
            }
            if (user.getActivityLevel() != null) sb.append("\n活動レベル: ").append(user.getActivityLevel());
        }
        
        sb.append("\n\n制約事項:");
        sb.append("\n- 絵文字を適切に使って、明るいスタイリストとしてアドバイスしてください。");
        sb.append("\n- 「今日の服装は〜」などの書き出しは不要です。いきなり具体的な提案から始めてください。");
        sb.append("\n- 具体的なアイテム名（例: パーカー、デニムパンツ、トレンチコート、トラックジャケット、シアサッカーシャツ等）を出してください。");
        sb.append("\n- 非常に簡潔に、です・ます調で「60文字以内」で出力してください。");
        
        return sb.toString();
    }

    private String translateCondition(String condition) {
        if (condition == null) return "不明";
        switch (condition.toLowerCase()) {
            case "clear": return "快晴";
            case "cloudy": return "曇り";
            case "rain": return "雨";
            case "snow": return "雪";
            default: return "不明";
        }
    }
}
