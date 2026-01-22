package com.example.Weather.dto.weather;

import lombok.Data;

@Data
public class MediumRangeForecast {
    private String date;
    private Integer wx;
    private Double maxtemp;
    private Double mintemp;
    private Integer pop;
}
