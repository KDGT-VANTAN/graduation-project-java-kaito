package com.example.Weather.service;

import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.List;
import java.util.ArrayList;

@Slf4j
@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class GeocodeService {

    private final RestTemplate restTemplate;
    private static final String NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
    private static final String NOMINATIM_REVERSE_URL = "https://nominatim.openstreetmap.org/reverse";

    // 簡易的なキャッシュ (メモリ上)
    private final Map<String, GeocodeResult> geocodeCache = new ConcurrentHashMap<>();
    private final Map<String, GeocodeResult> reverseCache = new ConcurrentHashMap<>();

    @SuppressWarnings("unchecked")
    public GeocodeResult geocode(String address) {
        if (address == null || address.trim().isEmpty())
            return null;
            
        // キャッシュチェック
        if (geocodeCache.containsKey(address)) {
            log.info("Geocode cache hit for: {}", address);
            return geocodeCache.get(address);
        }

        try {
            // 日本の地点を優先的に見つけるために ", Japan" を付与
            String searchQuery = address.contains("Japan") || address.contains("日本")
                    ? address
                    : address + ", Japan";

            HttpHeaders headers = new HttpHeaders();
            headers.set("User-Agent", "WeatherApp/1.0");

            HttpEntity<String> entity = new HttpEntity<>(headers);

                java.net.URI uri = UriComponentsBuilder.fromUriString(NOMINATIM_URL)
                    .queryParam("q", searchQuery)
                    .queryParam("format", "jsonv2")
                    .queryParam("limit", 1)
                    .queryParam("addressdetails", 1)
                    .queryParam("countrycodes", "jp")
                    .queryParam("accept-language", "ja,en")
                    .build()
                    .encode()
                    .toUri();

            log.info("Geocoding for: {} -> URI: {}", address, uri);

            ResponseEntity<Object[]> response = restTemplate.exchange(
                    uri,
                    HttpMethod.GET,
                    entity,
                    Object[].class);

            Object[] body = response.getBody();
            log.info("Geocode response body length: {}", body != null ? body.length : 0);
            
            if (body != null && body.length > 0) {
                Object firstResult = body[0];
                if (firstResult instanceof Map<?, ?>) {
                    Map<String, Object> result = (Map<String, Object>) firstResult;

                    // 重要度（importance）をチェックして、低すぎる結果は無視する
                    // ただし番地などの詳細検索（数字や「丁目/番/号」含む）は閾値を緩和
                    double importance = 0.0;
                    if (result.get("importance") != null) {
                        importance = Double.parseDouble(String.valueOf(result.get("importance")));
                    }

                    boolean detailedAddressQuery = address.matches(".*(\\d|丁目|番地|番|号|−|-|ー).*");
                    double threshold = detailedAddressQuery ? 0.0 : 0.01;

                    log.info("Result importance: {}, threshold: {}, display_name: {}", importance, threshold, result.get("display_name"));

                    if (importance < threshold) {
                        log.warn("Ignoring low importance result for {}: importance={}", address, importance);
                        return null;
                    }

                    GeocodeResult geocodeResult = new GeocodeResult();
                    geocodeResult.setLat(Double.parseDouble(String.valueOf(result.get("lat"))));
                    geocodeResult.setLon(Double.parseDouble(String.valueOf(result.get("lon"))));

                    // 表示名から国名などを除いてスッキリさせる
                    String fullDisplayName = (String) result.get("display_name");
                    geocodeResult.setFormalAddress(fullDisplayName);

                    String displayName = fullDisplayName;
                    if (displayName != null && displayName.contains(",")) {
                        displayName = displayName.split(",")[0];
                    }
                    geocodeResult.setDisplayName(displayName);
                    log.info("Geocode result: displayName={}, formalAddress={}", displayName, fullDisplayName);
                    
                    // キャッシュに保存
                    geocodeCache.put(address, geocodeResult);
                    
                    return geocodeResult;
                }
            }
        } catch (Exception e) {
            log.error("Geocoding failed for address: " + address, e);
        }
        return null;
    }

    @SuppressWarnings("unchecked")
    public List<GeocodeResult> searchCandidates(String address) {
        List<GeocodeResult> candidates = new ArrayList<>();
        if (address == null || address.trim().isEmpty())
            return candidates;

        try {
            String searchQuery = address.contains("Japan") || address.contains("日本")
                    ? address
                    : address + ", Japan";

            HttpHeaders headers = new HttpHeaders();
            headers.set("User-Agent", "WeatherApp/1.0");

            HttpEntity<String> entity = new HttpEntity<>(headers);

                java.net.URI uri = UriComponentsBuilder.fromUriString(NOMINATIM_URL)
                    .queryParam("q", searchQuery)
                    .queryParam("format", "jsonv2")
                    .queryParam("limit", 10)
                    .queryParam("addressdetails", 1)
                    .queryParam("countrycodes", "jp")
                    .queryParam("dedupe", 1)
                    .queryParam("accept-language", "ja,en")
                    .build()
                    .encode()
                    .toUri();

            log.info("Searching candidates for: {} -> URI: {}", address, uri);

            ResponseEntity<Object[]> response = restTemplate.exchange(
                    uri,
                    HttpMethod.GET,
                    entity,
                    Object[].class);

            Object[] body = response.getBody();
            log.info("Nominatim response body length: {}", body != null ? body.length : 0);
            
            if (body != null && body.length > 0) {
                for (Object resultObj : body) {
                    if (resultObj instanceof Map<?, ?>) {
                        Map<String, Object> result = (Map<String, Object>) resultObj;

                        double importance = 0.0;
                        if (result.get("importance") != null) {
                            importance = Double.parseDouble(String.valueOf(result.get("importance")));
                        }

                        boolean detailedAddressQuery = address.matches(".*(\\d|丁目|番地|番|号|−|-|ー).*");
                        double threshold = detailedAddressQuery ? 0.0 : 0.01;
                        if (importance < threshold) {
                            log.debug("Skipping (below threshold={}) result: {} (importance={})", threshold, result.get("display_name"), importance);
                            continue;
                        }

                        GeocodeResult geocodeResult = new GeocodeResult();
                        geocodeResult.setLat(Double.parseDouble(String.valueOf(result.get("lat"))));
                        geocodeResult.setLon(Double.parseDouble(String.valueOf(result.get("lon"))));

                        String fullDisplayName = (String) result.get("display_name");
                        geocodeResult.setFormalAddress(fullDisplayName);
                        log.info("Nominatim full display_name: {}", fullDisplayName);

                        String displayName = fullDisplayName;
                        if (displayName != null && displayName.contains(",")) {
                            displayName = displayName.split(",")[0];
                        }
                        geocodeResult.setDisplayName(displayName);
                        candidates.add(geocodeResult);
                    }
                }
            }
            log.info("Found {} candidates for search query: {}", candidates.size(), address);
        } catch (Exception e) {
            log.error("Search candidates failed for address: " + address, e);
        }
        return candidates;
    }

    public GeocodeResult reverseGeocode(Double lat, Double lon) {
        if (lat == null || lon == null) {
            return null;
        }

        // キャッシュキーを作成 (小数点以下4位までで丸める)
        String cacheKey = String.format("%.4f,%.4f", lat, lon);
        if (reverseCache.containsKey(cacheKey)) {
            log.info("Reverse geocode cache hit for: {}", cacheKey);
            return reverseCache.get(cacheKey);
        }

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("User-Agent", "WeatherApp/1.0");
            HttpEntity<String> entity = new HttpEntity<>(headers);

            java.net.URI uri = UriComponentsBuilder.fromUriString(NOMINATIM_REVERSE_URL)
                    .queryParam("lat", lat)
                    .queryParam("lon", lon)
                    .queryParam("format", "jsonv2")
                    .queryParam("addressdetails", 1)
                    .queryParam("accept-language", "ja,en")
                    .build()
                    .encode()
                    .toUri();

            log.info("Reverse geocoding for: lat={}, lon={} -> URI: {}", lat, lon, uri);

            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    uri,
                    HttpMethod.GET,
                    entity,
                    new ParameterizedTypeReference<Map<String, Object>>() {});

            Map<String, Object> result = response.getBody();
            if (result != null) {
                GeocodeResult geocodeResult = new GeocodeResult();
                geocodeResult.setLat(lat);
                geocodeResult.setLon(lon);

                String fullDisplayName = (String) result.get("display_name");
                geocodeResult.setFormalAddress(fullDisplayName);

                String displayName = fullDisplayName;
                if (displayName != null && displayName.contains(",")) {
                    displayName = displayName.split(",")[0];
                }
                geocodeResult.setDisplayName(displayName);
                
                log.info("Reverse geocode result: displayName={}, formalAddress={}", displayName, fullDisplayName);
                
                // キャッシュに保存
                reverseCache.put(cacheKey, geocodeResult);
                
                return geocodeResult;
            }
        } catch (Exception e) {
            log.error("Reverse geocoding failed for lat={}, lon={}", lat, lon, e);
        }
        return null;
    }

    @Data
    public static class GeocodeResult {
        private double lat;
        private double lon;
        private String displayName;
        private String formalAddress;
    }
}
