package com.example.Weather.controller;

import com.example.Weather.dto.CreatePostRequest;
import com.example.Weather.dto.PostResponse;
import com.example.Weather.service.PostService;
import com.example.Weather.service.UserService;
import com.example.Weather.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;
    private final UserService userService;

    /**
     * 新しい投稿を作成
     */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> createPost(
            @RequestParam("wearDate") String wearDate,
            @RequestParam(value = "imageUrl", required = false) String imageUrl,
            @RequestParam(value = "latitude", required = false) Double latitude,
            @RequestParam(value = "longitude", required = false) Double longitude,
            @RequestParam(value = "locationName", required = false) String locationName,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "image", required = false) MultipartFile image,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        CreatePostRequest request = new CreatePostRequest();
        request.setWearDate(java.time.LocalDate.parse(wearDate));
        request.setImageUrl(imageUrl);
        request.setLatitude(latitude);
        request.setLongitude(longitude);
        request.setLocationName(locationName);
        request.setDescription(description);
        request.setCategory(category);

        User user = userService.getUserByIdEntity(userId);
        try {
            PostResponse response = postService.createPost(user, request, image);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (IllegalArgumentException e) {
            // 投稿制限などの業務エラー
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .contentType(MediaType.TEXT_PLAIN)
                .body(e.getMessage());
        } catch (Exception e) {
            // その他のエラー
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .contentType(MediaType.TEXT_PLAIN)
                .body("エラーが発生しました: " + e.getMessage());
        }
    }

    /**
     * 投稿詳細を取得
     */
    @GetMapping("/{postId}")
    public ResponseEntity<PostResponse> getPost(
            @PathVariable Long postId,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        User user = null;
        if (userId != null) {
            user = userService.getUserByIdEntity(userId);
        }
        PostResponse response = postService.getPost(postId, user);
        return ResponseEntity.ok(response);
    }

    /**
     * 投稿を削除
     */
    @DeleteMapping("/{postId}")
    public ResponseEntity<Void> deletePost(
            @PathVariable Long postId,
            HttpServletRequest httpRequest) {
        System.out.println("===== DELETE /api/posts/" + postId + " =====");
        Long userId = (Long) httpRequest.getAttribute("userId");
        System.out.println("userId from request: " + userId);
        
        if (userId == null) {
            System.out.println("ERROR: userId is null");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserByIdEntity(userId);
        System.out.println("削除ユーザー: " + user.getEmail());
        postService.deletePost(postId, user);
        System.out.println("✅ 投稿削除成功");
        return ResponseEntity.noContent().build();
    }

    /**
     * フィード取得（新着順）
     */
    @GetMapping("/feed/newest")
    public ResponseEntity<Page<PostResponse>> getFeedNewest(
            Pageable pageable,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        User user = null;
        if (userId != null) {
            user = userService.getUserByIdEntity(userId);
        }
        Page<PostResponse> response = postService.getFeedNewest(user, pageable);
        return ResponseEntity.ok(response);
    }

    /**
     * フィード取得（人気順）
     */
    @GetMapping("/feed/popular")
    public ResponseEntity<Page<PostResponse>> getFeedPopular(
            Pageable pageable,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        User user = null;
        if (userId != null) {
            user = userService.getUserByIdEntity(userId);
        }
        Page<PostResponse> response = postService.getFeedPopular(user, pageable);
        return ResponseEntity.ok(response);
    }

    /**
     * フォロー中のユーザーの投稿を取得
     */
    @GetMapping("/feed/following")
    public ResponseEntity<Page<PostResponse>> getFollowingUsersFeed(
            Pageable pageable,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserByIdEntity(userId);
        Page<PostResponse> response = postService.getFollowingUsersFeed(user, pageable);
        return ResponseEntity.ok(response);
    }

    /**
     * ユーザーの投稿一覧を取得
     */
    @GetMapping("/users/{userId}")
    public ResponseEntity<Page<PostResponse>> getUserPosts(
            @PathVariable Long userId,
            Pageable pageable,
            HttpServletRequest httpRequest) {
        Long currentUserId = (Long) httpRequest.getAttribute("userId");
        User currentUser = null;
        if (currentUserId != null) {
            currentUser = userService.getUserByIdEntity(currentUserId);
        }
        Page<PostResponse> response = postService.getUserPosts(userId, currentUser, pageable);
        return ResponseEntity.ok(response);
    }

    /**
     * フィルター付きフィード取得
     */
    @GetMapping("/feed/filtered")
    public ResponseEntity<Page<PostResponse>> getFilteredFeed(
            @RequestParam(required = false) String locationName,
            @RequestParam(required = false) String weatherCondition,
            @RequestParam(required = false) String category,
            Pageable pageable,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserByIdEntity(userId);
        Page<PostResponse> response = postService.getFilteredFeed(user, locationName, weatherCondition, category, pageable);
        return ResponseEntity.ok(response);
    }

    /**
     * 地域フィルター
     */
    @GetMapping("/location/{locationName}")
    public ResponseEntity<Page<PostResponse>> getByLocation(
            @PathVariable String locationName,
            Pageable pageable,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserByIdEntity(userId);
        Page<PostResponse> response = postService.getByLocation(locationName, user, pageable);
        return ResponseEntity.ok(response);
    }

    /**
     * 天気フィルター
     */
    @GetMapping("/weather/{weatherCondition}")
    public ResponseEntity<Page<PostResponse>> getByWeather(
            @PathVariable String weatherCondition,
            Pageable pageable,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserByIdEntity(userId);
        Page<PostResponse> response = postService.getByWeather(weatherCondition, user, pageable);
        return ResponseEntity.ok(response);
    }

    /**
     * 気温範囲での検索（類似天気）
     */
    @GetMapping("/temperature-range")
    public ResponseEntity<Page<PostResponse>> getByTemperatureRange(
            @RequestParam Integer minTemp,
            @RequestParam Integer maxTemp,
            Pageable pageable,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserByIdEntity(userId);
        Page<PostResponse> response = postService.getByTemperatureRange(minTemp, maxTemp, user, pageable);
        return ResponseEntity.ok(response);
    }

    /**
     * カテゴリフィルター
     */
    @GetMapping("/category/{category}")
    public ResponseEntity<Page<PostResponse>> getByCategory(
            @PathVariable String category,
            Pageable pageable,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User user = userService.getUserByIdEntity(userId);
        Page<PostResponse> response = postService.getByCategory(category, user, pageable);
        return ResponseEntity.ok(response);
    }

    /**
     * キーワード検索
     */
    @GetMapping("/search")
    public ResponseEntity<Page<PostResponse>> searchPosts(
            @RequestParam String keyword,
            Pageable pageable,
            HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        User user = null;
        if (userId != null) {
            user = userService.getUserByIdEntity(userId);
        }
        Page<PostResponse> response = postService.searchPosts(keyword, user, pageable);
        return ResponseEntity.ok(response);
    }

    /**
     * 今日の投稿状況をチェック
     */
    @GetMapping("/check-status")
    public ResponseEntity<Boolean> checkPostStatus(HttpServletRequest httpRequest) {
        Long userId = (Long) httpRequest.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.ok(false);
        }
        User user = userService.getUserByIdEntity(userId);
        boolean hasPosted = postService.hasPostedToday(user);
        return ResponseEntity.ok(hasPosted);
    }
}
