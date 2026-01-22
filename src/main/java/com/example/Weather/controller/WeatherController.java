package com.example.Weather.controller;

import com.example.Weather.dto.weather.WeatherResponse;
import com.example.Weather.service.WeatherService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/weather")
@RequiredArgsConstructor
public class WeatherController {

    private final WeatherService weatherService;

    @GetMapping
    public WeatherResponse getWeather(@RequestParam Double lat, @RequestParam Double lon) {
        return weatherService.getPinpointWeather(lat, lon);
    }
}
