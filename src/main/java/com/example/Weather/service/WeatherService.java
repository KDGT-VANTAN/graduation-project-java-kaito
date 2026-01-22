package com.example.Weather.service;

import com.example.Weather.dto.weather.WeatherResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

@Service
@RequiredArgsConstructor
public class WeatherService {

    private final RestTemplate restTemplate;

    @Value("${weathernews.api.url}")
    private String apiUrl;

    @Value("${weathernews.api.key}")
    private String apiKey;

    public WeatherResponse getPinpointWeather(Double lat, Double lon) {
        if (apiUrl == null || apiKey == null) {
            throw new IllegalStateException("API configuration is missing");
        }

        HttpHeaders headers = new HttpHeaders();
        if (apiKey != null) {
            headers.set("X-API-Key", apiKey);
        }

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

        return response != null ? response.getBody() : null;
    }
}
