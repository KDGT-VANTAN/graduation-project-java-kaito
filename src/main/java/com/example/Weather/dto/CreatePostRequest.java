package com.example.Weather.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreatePostRequest {

    private String imageUrl; // コーデ写真

    private LocalDate wearDate; // 着用日時

    private Double latitude; // 着用地域（緯度）
    private Double longitude; // 着用地域（経度）
    private String locationName; // 地域名

    private String description; // コメント・説明文

    private String category; // カテゴリ
}
