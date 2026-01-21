package com.example.Weather.service;

import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class GeocodeService {

    private final RestTemplate restTemplate;
    private static final String NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";

    @Data
    public static class GeocodeResult {
        private Double lat;
        private Double lon;
        private String displayName;
    }

    public GeocodeResult geocode(String address) {
        if (address == null || address.trim().isEmpty())
            return null;

        try {
            // 日本の地点を優先的に見つけるために ", Japan" を付与
            String searchQuery = address.contains("Japan") || address.contains("日本")
                    ? address
                    : address + ", Japan";

            HttpHeaders headers = new HttpHeaders();
            headers.set("User-Agent", "WeatherApp/1.0");

            HttpEntity<String> entity = new HttpEntity<>(headers);

            java.net.URI uri = UriComponentsBuilder.fromHttpUrl(NOMINATIM_URL)
                    .queryParam("q", searchQuery)
                    .queryParam("format", "json")
                    .queryParam("limit", 1)
                    .queryParam("accept-language", "ja,en")
                    .build()
                    .encode()
                    .toUri();

            ResponseEntity<Object[]> response = restTemplate.exchange(
                    uri,
                    HttpMethod.GET,
                    entity,
                    Object[].class);

            Object[] body = response.getBody();
            if (body != null && body.length > 0) {
                Object firstResult = body[0];
                if (firstResult instanceof Map<?, ?>) {
                    Map<String, Object> result = (Map<String, Object>) firstResult;

                    // 重要度（importance）をチェックして、低すぎる結果は無視する
                    // 一般的な都市やランドマークは 0.1 以上の重要度を持つことが多い
                    double importance = 0.0;
                    if (result.get("importance") != null) {
                        importance = Double.parseDouble(String.valueOf(result.get("importance")));
                    }

                    if (importance < 0.01) {
                        log.warn("Ignoring low importance result for {}: importance={}", address, importance);
                        return null;
                    }

                    GeocodeResult geocodeResult = new GeocodeResult();
                    geocodeResult.setLat(Double.parseDouble(String.valueOf(result.get("lat"))));
                    geocodeResult.setLon(Double.parseDouble(String.valueOf(result.get("lon"))));

                    // 表示名から国名などを除いてスッキリさせる
                    String displayName = (String) result.get("display_name");
                    if (displayName != null && displayName.contains(",")) {
                        displayName = displayName.split(",")[0];
                    }
                    geocodeResult.setDisplayName(displayName);
                    return geocodeResult;
                }
            }
        } catch (Exception e) {
            log.error("Geocoding failed for address: " + address, e);
        }
        return null;
    }
}
