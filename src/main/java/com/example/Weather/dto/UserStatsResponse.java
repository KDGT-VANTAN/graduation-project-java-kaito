package com.example.Weather.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserStatsResponse {

    private Long userId;
    private String nickname;

    private Integer postCount; // 投稿数
    private Integer followerCount; // フォロワー数
    private Integer followingCount; // フォロー数

    private Boolean isFollowing; // 現在のユーザーがフォローしているか
}
