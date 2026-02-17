package com.example.Weather.service;

import com.example.Weather.dto.CreatePostRequest;
import com.example.Weather.dto.PostResponse;
import com.example.Weather.entity.Post;
import com.example.Weather.entity.User;
import com.example.Weather.repository.PostRepository;
import com.example.Weather.repository.LikeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class PostService {

    private final PostRepository postRepository;
    private final LikeRepository likeRepository;
    private final WeatherService weatherService;
    private final UserService userService;
    private final SupabaseStorageService supabaseStorageService;

    /**
     * 新しい投稿を作成（1日1回の制限をチェック & Supabaseに画像をアップロード）
     */
    public PostResponse createPost(User user, CreatePostRequest request, org.springframework.web.multipart.MultipartFile imageFile) {
        // 1日1回投稿制限チェック
        if (postRepository.existsByUserAndPostDate(user, LocalDate.now())) {
            throw new IllegalArgumentException("既に今日の投稿を作成しています。明日以降に投稿してください。");
        }

        // Supabaseに画像をアップロード
        String imageUrl = request.getImageUrl();
        if (imageFile != null && !imageFile.isEmpty()) {
            try {
                imageUrl = supabaseStorageService.uploadImageToBucket(
                        imageFile.getBytes(),
                        imageFile.getOriginalFilename(),
                        imageFile.getContentType() != null ? imageFile.getContentType() : "image/jpeg",
                        supabaseStorageService.getPostsBucket()
                );
                if (imageUrl == null) {
                    throw new RuntimeException("Supabaseへの画像アップロードに失敗しました");
                }
            } catch (java.io.IOException e) {
                throw new RuntimeException("画像ファイルの処理中にエラーが発生しました", e);
            }
        }

        // 天気情報を自動取得
        Integer temperature = null;
        String weatherCondition = null;
        Integer humidity = null;
        Integer windSpeed = null;
        
        if (request.getLatitude() != null && request.getLongitude() != null) {
            try {
                com.example.Weather.dto.weather.WeatherResponse weatherInfo = 
                    weatherService.getPinpointWeather(request.getLatitude(), request.getLongitude());
                
                if (weatherInfo != null && weatherInfo.getWxdata() != null && !weatherInfo.getWxdata().isEmpty()) {
                    com.example.Weather.dto.weather.WeatherDataDTO weatherData = weatherInfo.getWxdata().get(0);
                    if (weatherData.getSrf() != null && !weatherData.getSrf().isEmpty()) {
                        com.example.Weather.dto.weather.ShortRangeForecast forecast = weatherData.getSrf().get(0);
                        temperature = forecast.getTemp() != null ? forecast.getTemp().intValue() : null;
                        humidity = forecast.getRhum();
                        windSpeed = forecast.getWndspd() != null ? forecast.getWndspd().intValue() : null;
                        
                        // 天気コード（wx）から天気文字列に変換
                        if (forecast.getWx() != null) {
                            weatherCondition = convertWeatherCode(forecast.getWx());
                        }
                    }
                }
            } catch (Exception e) {
                // 天気情報取得に失敗した場合はエラーを投げない（スキップ）
                System.err.println("Failed to fetch weather info: " + e.getMessage());
            }
        }

        // 投稿を作成
        Post post = new Post();
        post.setUser(user);
        post.setImageUrl(imageUrl);
        post.setWearDate(request.getWearDate());
        post.setLatitude(request.getLatitude());
        post.setLongitude(request.getLongitude());
        post.setLocationName(request.getLocationName());
        post.setDescription(request.getDescription());
        post.setCategory(request.getCategory());

        // 天気情報を設定
        post.setTemperature(temperature);
        post.setWeatherCondition(weatherCondition);
        post.setHumidity(humidity);
        post.setWindSpeed(windSpeed);

        post.setLikeCount(0);
        post.setCommentCount(0);

        Post savedPost = postRepository.save(post);
        return convertToResponse(savedPost, user);
    }

    /**
     * 天気コード（wx）から天気文字列に変換
     */
    private String convertWeatherCode(Integer code) {
        if (code == null) return "不明";
        
        // Weathernews APIのコード体系 (100系:晴れ, 200系:曇り, 300系:雨, 400系:雪など)
        if (code == 100) return "晴れ";
        if (code >= 101 && code <= 110) return "晴れ（時々曇り）";
        if (code >= 200 && code < 300) return "曇り";
        if (code >= 300 && code < 400) return "雨";
        if (code >= 400 && code < 500) return "雪";
        if (code >= 500 && code < 800) return "荒天"; // 雷、あられなど
        
        // 以前の簡易コード体系への互換性
        return switch (code) {
            case 0, 1 -> "晴れ";
            case 2 -> "曇り";
            case 3 -> "雨";
            case 4 -> "みぞれ";
            case 5 -> "雪";
            case 6 -> "あられ";
            case 7 -> "霧";
            default -> "不明";
        };
    }

    /**
     * 投稿を削除
     */
    public void deletePost(Long postId, User user) {
        Post post = postRepository.findById((long) postId)
                .orElseThrow(() -> new IllegalArgumentException("投稿が見つかりません"));

        if (!post.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("この投稿を削除する権限がありません");
        }

        postRepository.delete(post);
    }

    /**
     * 投稿詳細を取得
     */
    @Transactional(readOnly = true)
    public PostResponse getPost(Long postId, User currentUser) {
        Post post = postRepository.findById((long) postId)
                .orElseThrow(() -> new IllegalArgumentException("投稿が見つかりません"));

        return convertToResponse(post, currentUser);
    }

    /**
     * フィード取得（新着順） - 今日の投稿のみ
     */
    @Transactional(readOnly = true)
    public Page<PostResponse> getFeedNewest(User user, Pageable pageable) {
        Page<Post> posts = postRepository.findByPostDateOrderByCreatedAtDesc(LocalDate.now(), pageable);
        return convertToResponsePage(posts, user);
    }

    /**
     * フィード取得（人気順） - 今日の投稿のみ
     */
    @Transactional(readOnly = true)
    public Page<PostResponse> getFeedPopular(User user, Pageable pageable) {
        Page<Post> posts = postRepository.findPopularToday(LocalDate.now(), pageable);
        return convertToResponsePage(posts, user);
    }

    /**
     * ユーザーの投稿一覧
     */
    @Transactional(readOnly = true)
    public Page<PostResponse> getUserPosts(Long userId, User currentUser, Pageable pageable) {
        User targetUser = userService.getUserByIdEntity(userId);
        Page<Post> posts = postRepository.findByUserOrderByCreatedAtDesc(targetUser, pageable);
        return convertToResponsePage(posts, currentUser);
    }

    /**
     * フィルター付きフィード取得
     */
    @Transactional(readOnly = true)
    public Page<PostResponse> getFilteredFeed(User user, String locationName, String weatherCondition, 
                                              String category, Pageable pageable) {
        Page<Post> posts = postRepository.findWithFilters(locationName, weatherCondition, category, pageable);
        return convertToResponsePage(posts, user);
    }

    /**
     * 地域フィルター
     */
    @Transactional(readOnly = true)
    public Page<PostResponse> getByLocation(String locationName, User user, Pageable pageable) {
        Page<Post> posts = postRepository.findByLocationNameOrderByCreatedAtDesc(locationName, pageable);
        return convertToResponsePage(posts, user);
    }

    /**
     * 天気フィルター
     */
    @Transactional(readOnly = true)
    public Page<PostResponse> getByWeather(String weatherCondition, User user, Pageable pageable) {
        Page<Post> posts = postRepository.findByWeatherConditionOrderByCreatedAtDesc(weatherCondition, pageable);
        return convertToResponsePage(posts, user);
    }

    /**
     * 気温範囲での検索（類似天気の投稿）
     */
    @Transactional(readOnly = true)
    public Page<PostResponse> getByTemperatureRange(Integer minTemp, Integer maxTemp, User user, Pageable pageable) {
        Page<Post> posts = postRepository.findByTemperatureRange(minTemp, maxTemp, pageable);
        return convertToResponsePage(posts, user);
    }

    /**
     * カテゴリフィルター
     */
    @Transactional(readOnly = true)
    public Page<PostResponse> getByCategory(String category, User user, Pageable pageable) {
        Page<Post> posts = postRepository.findByCategoryOrderByCreatedAtDesc(category, pageable);
        return convertToResponsePage(posts, user);
    }

    /**
     * フォロー中のユーザーの投稿を取得 - 今日の投稿のみ
     */
    @Transactional(readOnly = true)
    public Page<PostResponse> getFollowingUsersFeed(User user, Pageable pageable) {
        Page<Post> posts = postRepository.findFollowingUsersPostsToday(user, LocalDate.now(), pageable);
        return convertToResponsePage(posts, user);
    }

    /**
     * キーワード検索 - 今日の投稿のみ
     */
    @Transactional(readOnly = true)
    public Page<PostResponse> searchPosts(String keyword, User user, Pageable pageable) {
        Page<Post> posts = postRepository.searchByKeyword(keyword, LocalDate.now(), pageable);
        return convertToResponsePage(posts, user);
    }

    /**
     * 今日の投稿があるかチェック
     */
    @Transactional(readOnly = true)
    public boolean hasPostedToday(User user) {
        return postRepository.existsByUserAndPostDate(user, LocalDate.now());
    }

    /**
     * Post を PostResponse に変換
     */
    private PostResponse convertToResponse(Post post, User currentUser) {
        PostResponse response = new PostResponse();
        response.setId(post.getId());
        response.setUserId(post.getUser().getId());
        response.setNickname(post.getUser().getNickname());
        response.setUserIconUrl(post.getUser().getIconUrl());
        response.setImageUrl(post.getImageUrl());
        response.setWearDate(post.getWearDate());
        response.setLatitude(post.getLatitude());
        response.setLongitude(post.getLongitude());
        response.setLocationName(post.getLocationName());
        response.setTemperature(post.getTemperature());
        response.setWeatherCondition(post.getWeatherCondition());
        response.setHumidity(post.getHumidity());
        response.setWindSpeed(post.getWindSpeed());
        response.setDescription(post.getDescription());
        response.setCategory(post.getCategory());
        response.setLikeCount(post.getLikeCount());
        response.setCommentCount(post.getCommentCount());
        response.setCreatedAt(post.getCreatedAt());
        response.setUpdatedAt(post.getUpdatedAt());
        
        // 現在のユーザーがいいねしているか
        boolean isLiked = false;
        if (currentUser != null) {
            isLiked = likeRepository.findByPostAndUser(post, currentUser).isPresent();
        }
        response.setIsLiked(isLiked);
        
        // 投稿者が現在のユーザーか
        boolean isPostedByCurrentUser = false;
        if (currentUser != null) {
            isPostedByCurrentUser = post.getUser().getId().equals(currentUser.getId());
        }
        response.setIsPostedByCurrentUser(isPostedByCurrentUser);
        
        return response;
    }

    /**
     * Page<Post> を Page<PostResponse> に変換
     */
    private Page<PostResponse> convertToResponsePage(Page<Post> postPage, User currentUser) {
        List<PostResponse> responses = postPage.getContent().stream()
                .map(post -> convertToResponse(post, currentUser))
                .collect(Collectors.toList());
        
        return new PageImpl<>(responses, postPage.getPageable(), postPage.getTotalElements());
    }
}
