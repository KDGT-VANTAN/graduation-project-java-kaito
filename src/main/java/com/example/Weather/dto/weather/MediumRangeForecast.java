package com.example.Weather.dto.weather;

import lombok.Data;

@Data
public class MediumRangeForecast {
    private String date;
    private Integer wx;
    private Double maxtemp;
    private Double mintemp;
    private Integer pop;
    private Integer pop1;
    private Integer pop2;
    private Integer pop3;
    private Integer pop4;
}
