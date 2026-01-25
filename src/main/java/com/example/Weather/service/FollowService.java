package com.example.Weather.service;

import com.example.Weather.entity.Follow;
import com.example.Weather.entity.User;
import com.example.Weather.repository.FollowRepository;
import com.example.Weather.repository.UserRepository;
import com.example.Weather.dto.UserResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class FollowService {

    private final FollowRepository followRepository;
    private final UserRepository userRepository;

    /**
     * フォロワー一覧を取得
     */
    @Transactional(readOnly = true)
    public List<UserResponse> getFollowers(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("ユーザーが見つかりません"));
        
        return followRepository.findByFollowing(user).stream()
                .map(follow -> convertToUserResponse(follow.getFollower()))
                .collect(Collectors.toList());
    }

    /**
     * フォロー中の一覧を取得
     */
    @Transactional(readOnly = true)
    public List<UserResponse> getFollowing(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("ユーザーが見つかりません"));
        
        return followRepository.findByFollower(user).stream()
                .map(follow -> convertToUserResponse(follow.getFollowing()))
                .collect(Collectors.toList());
    }

    private UserResponse convertToUserResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getEmail(),
                user.getNickname(),
                user.getIconUrl(),
                user.getBirthday(),
                user.getHeight(),
                user.getGender(),
                user.getProvider(),
                user.getCreatedAt(),
                user.getTemperatureSensitivity(),
                user.getActivityLevel(),
                user.getBaseMetabolismLevel(),
                user.getClothingSize(),
                user.getStylePreference()
        );
    }

    /**
     * ユーザーをフォロー
     */
    public void followUser(User follower, Long followingUserId) {
        User following = userRepository.findById((long) followingUserId)
                .orElseThrow(() -> new IllegalArgumentException("ユーザーが見つかりません"));

        if (follower.getId().equals(following.getId())) {
            throw new IllegalArgumentException("自分自身をフォローできません");
        }

        // 既にフォローしているかチェック
        Optional<Follow> existingFollow = followRepository.findByFollowerAndFollowing(follower, following);
        if (existingFollow.isPresent()) {
            throw new IllegalArgumentException("既にフォローしています");
        }

        Follow follow = new Follow();
        follow.setFollower(follower);
        follow.setFollowing(following);

        followRepository.save(follow);
    }

    /**
     * ユーザーをアンフォロー
     */
    public void unfollowUser(User follower, Long followingUserId) {
        User following = userRepository.findById((long) followingUserId)
                .orElseThrow(() -> new IllegalArgumentException("ユーザーが見つかりません"));

        followRepository.deleteByFollowerAndFollowing(follower, following);
    }

    /**
     * フォロー関係をチェック
     */
    @Transactional(readOnly = true)
    public boolean isFollowing(User follower, Long followingUserId) {
        User following = userRepository.findById((long) followingUserId)
                .orElseThrow(() -> new IllegalArgumentException("ユーザーが見つかりません"));

        return followRepository.findByFollowerAndFollowing(follower, following).isPresent();
    }

    /**
     * フォロワー数を取得
     */
    @Transactional(readOnly = true)
    public long getFollowerCount(Long userId) {
        User user = userRepository.findById((long) userId)
                .orElseThrow(() -> new IllegalArgumentException("ユーザーが見つかりません"));

        return followRepository.countByFollowing(user);
    }

    /**
     * フォロー数を取得
     */
    @Transactional(readOnly = true)
    public long getFollowingCount(Long userId) {
        User user = userRepository.findById((long) userId)
                .orElseThrow(() -> new IllegalArgumentException("ユーザーが見つかりません"));

        return followRepository.countByFollower(user);
    }

}
