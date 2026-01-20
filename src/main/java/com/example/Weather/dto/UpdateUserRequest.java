package com.example.Weather.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class UpdateUserRequest {
    private String nickname;
    private LocalDate birthday;
    private Integer height;
    private String gender;
    private String location;
}
