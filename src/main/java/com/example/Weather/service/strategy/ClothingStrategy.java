package com.example.Weather.service.strategy;

import com.example.Weather.dto.weather.WeatherData;
import com.example.Weather.entity.User;

import java.util.List;

public interface ClothingStrategy {
    boolean supports(String scene);

    String determineOuter(double apparentTemp, WeatherData weather, User user);

    String determineTop(double apparentTemp, WeatherData weather, User user);

    String determineBottom(double apparentTemp, WeatherData weather, User user);

    String determineAccessories(double apparentTemp, WeatherData weather, User user);

    List<String> determineAdditionalItems(WeatherData weather, User user);
}
