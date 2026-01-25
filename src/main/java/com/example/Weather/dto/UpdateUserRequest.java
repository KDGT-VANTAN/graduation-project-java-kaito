package com.example.Weather.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class UpdateUserRequest {
    private String nickname;
    private String iconUrl;
    private LocalDate birthday;
    private Integer height;
    private String gender;
    private Integer temperatureSensitivity;
    private String activityLevel;
    private Integer baseMetabolismLevel;
    private String clothingSize;
    private String stylePreference;
}
