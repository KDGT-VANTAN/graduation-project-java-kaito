package com.example.Weather.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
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
