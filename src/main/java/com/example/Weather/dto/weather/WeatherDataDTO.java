package com.example.Weather.dto.weather;

import lombok.Data;
import java.util.List;

@Data
public class WeatherDataDTO {
    private Double lat;
    private Double lon;
    private List<ShortRangeForecast> srf;
    private List<MediumRangeForecast> mrf;
}
