package com.example.Weather.service;

import com.example.Weather.dto.weather.WeatherResponse;
import com.example.Weather.dto.weather.WeatherDataDTO;
import com.example.Weather.dto.weather.ShortRangeForecast;
import com.example.Weather.dto.weather.MediumRangeForecast;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class WeatherService {

    private final RestTemplate restTemplate;
    
    // 簡易的なキャッシュ (メモリ上, 有効期限は管理しない簡易的なもの)
    private final Map<String, CachedWeather> weatherCache = new ConcurrentHashMap<>();
    private static final long CACHE_DURATION = 15 * 60 * 1000; // 15分

    @lombok.Data
    @lombok.AllArgsConstructor
    private static class CachedWeather {
        private WeatherResponse data;
        private long timestamp;
    }

    @Value("${weathernews.api.url:https://wxtech.weathernews.com/api/v1/ss1wx}")
    private String apiUrl;

    @Value("${weathernews.api.key:kKmcTu2Rc6a16T4juPzMKa6wDx0tuJIC7RRfG8bZ}")
    private String apiKey;

    public WeatherResponse getPinpointWeather(Double lat, Double lon) {
        if (lat == null || lon == null) return null;
        
        // キャッシュキー作成 (小数点以下2位までで丸める)
        String cacheKey = String.format("%.2f,%.2f", lat, lon);
        CachedWeather cached = weatherCache.get(cacheKey);
        if (cached != null && (System.currentTimeMillis() - cached.getTimestamp() < CACHE_DURATION)) {
            System.out.println("Weather cache hit for: " + cacheKey);
            return cached.getData();
        }

        try {
            if (apiUrl == null || apiKey == null) {
                System.err.println("API configuration is missing, using mock");
                return createMockWeatherResponse(lat, lon);
            }

            HttpHeaders headers = new HttpHeaders();
            headers.set("X-API-Key", apiKey);

            HttpEntity<String> entity = new HttpEntity<>(headers);

            java.net.URI uri = UriComponentsBuilder.fromUriString(apiUrl)
                    .queryParam("lat", String.valueOf(lat))
                    .queryParam("lon", String.valueOf(lon))
                    .build()
                    .toUri();

            ResponseEntity<WeatherResponse> response = restTemplate.exchange(
                    uri,
                    HttpMethod.GET,
                    entity,
                    WeatherResponse.class);

            if (response != null && response.getBody() != null) {
                WeatherResponse data = response.getBody();
                weatherCache.put(cacheKey, new CachedWeather(data, System.currentTimeMillis()));
                return data;
            }
            return createMockWeatherResponse(lat, lon);
        } catch (Exception e) {
            System.err.println("Weather API call failed: " + e.getMessage());
            return createMockWeatherResponse(lat, lon);
        }
    }

    private WeatherResponse createMockWeatherResponse(Double lat, Double lon) {
        WeatherResponse mock = new WeatherResponse();
        mock.setRequestId("mock-" + System.currentTimeMillis());
        
        WeatherDataDTO data = new WeatherDataDTO();
        data.setLat(lat);
        data.setLon(lon);
        
        // SRF (Short Range Forecast) - 現在の天気用
        List<ShortRangeForecast> srfList = new ArrayList<>();
        ShortRangeForecast srf = new ShortRangeForecast();
        srf.setDate(new java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ssXXX").format(new java.util.Date()));
        srf.setWx(100); // 晴れ
        srf.setTemp(20.0);
        srf.setPrec(0.0);
        srf.setWndspd(2.0);
        srf.setWnddir(1);
        srf.setRhum(50);
        srf.setPop(0);
        srfList.add(srf);
        data.setSrf(srfList);
        
        // MRF (Medium Range Forecast) - 週間天気用
        List<MediumRangeForecast> mrfList = new ArrayList<>();
        java.util.Calendar cal = java.util.Calendar.getInstance();
        java.text.SimpleDateFormat sdf = new java.text.SimpleDateFormat("yyyy-MM-dd");
        
        for (int i = 0; i < 7; i++) {
            MediumRangeForecast mrf = new MediumRangeForecast();
            mrf.setDate(sdf.format(cal.getTime()));
            mrf.setWx(100);
            mrf.setMaxtemp(22.0);
            mrf.setMintemp(15.0);
            mrf.setPop(0);
            mrfList.add(mrf);
            cal.add(java.util.Calendar.DATE, 1);
        }
        data.setMrf(mrfList);
        
        mock.setWxdata(Collections.singletonList(data));
        System.out.println("Returning realistic mock weather data for lat=" + lat + ", lon=" + lon);
        return mock;
    }
}
