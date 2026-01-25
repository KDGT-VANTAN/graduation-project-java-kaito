package com.example.Weather.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PostResponse {

    private Long id;

    private Long userId;
    private String nickname;
    private String userIconUrl;

    private String imageUrl;

    private LocalDate wearDate;

    private Double latitude;
    private Double longitude;
    private String locationName;

    private Integer temperature;
    private String weatherCondition;
    private Integer humidity;
    private Integer windSpeed;

    private String description;
    private String category;

    private Integer likeCount;
    private Integer commentCount;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // フロントで使う情報
    private Boolean isLiked; // 現在のユーザーがいいねしているか
    private Boolean isPostedByCurrentUser; // 現在のユーザーの投稿か
}
