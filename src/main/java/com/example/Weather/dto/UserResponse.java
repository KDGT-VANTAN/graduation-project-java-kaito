package com.example.Weather.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UserResponse {
    private Long id;
    private String email;
    private String nickname;
    private String iconUrl;
    private LocalDate birthday;
    private Integer height;
    private String gender;
    private String provider;
    private LocalDateTime createdAt;
    private Integer temperatureSensitivity;
    private String activityLevel;
    private Integer baseMetabolismLevel;
    private String clothingSize;
    private String stylePreference;
}
