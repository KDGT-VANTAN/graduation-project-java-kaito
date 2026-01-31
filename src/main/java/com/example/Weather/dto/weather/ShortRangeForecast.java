package com.example.Weather.dto.weather;

import lombok.Data;

@Data
public class ShortRangeForecast {
    private String date;
    private Integer wx;
    private Double temp;
    private Double prec;
    private Double arpress;
    private Double wndspd;
    private Integer wnddir;
    private Integer rhum;
    private Integer pop;
}
