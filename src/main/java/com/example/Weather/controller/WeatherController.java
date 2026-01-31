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
        WeatherResponse response = weatherService.getPinpointWeather(lat, lon);
        if (response == null) {
            // エラー時は404または500ではなく、モックデータを返すか、エラーとして扱う
            // フロントエンドで「取得失敗」を表示させるために、ここではあえて例外を投げるか
            // あるいは空のオブジェクトを返す
            throw new RuntimeException("Weather data not available for this location");
        }
        return response;
    }
}
