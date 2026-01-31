package com.example.Weather.dto.weather;

import lombok.Data;
import java.util.List;

@Data
public class WeatherResponse {
    private String requestId;
    private List<WeatherDataDTO> wxdata;
}
