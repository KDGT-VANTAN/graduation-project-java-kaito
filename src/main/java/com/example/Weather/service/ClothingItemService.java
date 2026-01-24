package com.example.Weather.service;

import com.example.Weather.dto.ClothingItemResponse;
import com.example.Weather.entity.ClothingItem;
import com.example.Weather.entity.User;
import com.example.Weather.repository.ClothingItemRepository;
import com.example.Weather.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ClothingItemService {

    private final ClothingItemRepository clothingItemRepository;
    private final UserRepository userRepository;
    private final AIService aiService;

    public ClothingItemResponse saveItem(Long userId, ClothingItem item) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        item.setUser(user);
        ClothingItem saved = clothingItemRepository.save(item);
        return mapToResponse(saved);
    }

    public ClothingItemResponse saveItemWithImage(Long userId, String type, String size, Set<String> scenes,
            MultipartFile imageFile) throws IOException {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        ClothingItem item = new ClothingItem();
        item.setUser(user);
        item.setType(type);
        item.setSize(size);
        item.setScenes(scenes);

        if (imageFile != null && !imageFile.isEmpty()) {
            byte[] bytes = imageFile.getBytes();

            // 画像の保存処理のみを行う（AI解析は不要との指示によりカット）
            String fileName = UUID.randomUUID().toString() + "_" + imageFile.getOriginalFilename();
            Path uploadPath = Paths.get("uploads");
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
            Path filePath = uploadPath.resolve(fileName);
            Files.write(filePath, bytes);

            item.setImageUrl("/uploads/" + fileName);
        }

        ClothingItem saved = clothingItemRepository.save(item);
        return mapToResponse(saved);
    }

    public List<ClothingItemResponse> getItemsByUserId(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return clothingItemRepository.findByUserOrderByCreatedAtDesc(user)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private ClothingItemResponse mapToResponse(ClothingItem item) {
        ClothingItemResponse response = new ClothingItemResponse();
        response.setId(item.getId());
        response.setUserId(item.getUser().getId());
        response.setType(item.getType());
        response.setSize(item.getSize());
        response.setImageUrl(item.getImageUrl());
        response.setCategory(determineCategory(item.getType()));
        response.setColor(item.getColor());
        response.setStyleDescription(item.getStyleDescription());
        response.setScenes(item.getScenes());
        response.setCreatedAt(item.getCreatedAt());
        return response;
    }

    private String determineCategory(String type) {
        if (type == null)
            return "その他";
        String t = type.toLowerCase();

        // トップス（ニット、セーター、スウェット、パーカー、Tシャツなど）
        if (t.contains("ニット") || t.contains("セーター") || t.contains("スウェット") ||
                t.contains("パーカー") || t.contains("tシャツ") || t.contains("シャツ") ||
                t.contains("ブラウス") || t.contains("ポロシャツ") || t.contains("ロンt") ||
                t.contains("タンクトップ") || t.contains("ノースリーブ") || t.contains("インナー")) {
            return "トップス";
        }

        // アウター
        if (t.contains("コート") || t.contains("ダウン") || t.contains("ジャケット") ||
                t.contains("ブルゾン") || t.contains("カーディガン") || t.contains("ベスト")) {
            return "アウター";
        }

        // ボトムス
        if (t.contains("デニム") || t.contains("ジーンズ") || t.contains("パンツ") ||
                t.contains("スカート") || t.contains("スラックス") || t.contains("チノパン")) {
            return "ボトムス";
        }

        // 小物
        if (t.contains("マフラー") || t.contains("手袋") || t.contains("帽子") || t.contains("サングラス")) {
            return "小物";
        }

        // ワンピース
        if (t.contains("ワンピース")) {
            return "ワンピース";
        }

        return "その他";
    }

    public void deleteItem(Long userId, Long itemId) {
        ClothingItem item = clothingItemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Item not found"));

        if (!item.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }

        clothingItemRepository.delete(item);
    }
}
