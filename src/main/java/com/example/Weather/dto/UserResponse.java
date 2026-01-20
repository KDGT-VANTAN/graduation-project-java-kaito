package com.example.Weather.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String email;
    private String nickname;
    private LocalDate birthday;
    private Integer height;
    private String gender;
    private String location;
    private String provider;
    private LocalDateTime createdAt;
}
