package com.example.Weather.controller;

import com.example.Weather.dto.ClothingItemResponse;
import com.example.Weather.entity.ClothingItem;
import com.example.Weather.service.ClothingItemService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/closet")
@RequiredArgsConstructor
public class ClothingItemController {

    private final ClothingItemService clothingItemService;

    @PostMapping
    public ClothingItemResponse addClothingItem(@RequestBody ClothingItem item, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            throw new RuntimeException("Unauthorized");
        }
        return clothingItemService.saveItem(userId, item);
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ClothingItemResponse addClothingItemWithImage(
            @RequestParam("type") String type,
            @RequestParam("size") String size,
            @RequestParam(value = "scenes", required = false) Set<String> scenes,
            @RequestParam(value = "image", required = false) MultipartFile image,
            HttpServletRequest request) throws IOException {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            throw new RuntimeException("Unauthorized");
        }
        return clothingItemService.saveItemWithImage(userId, type, size, scenes, image);
    }

    @GetMapping
    public List<ClothingItemResponse> getMyCloset(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            throw new RuntimeException("Unauthorized");
        }
        return clothingItemService.getItemsByUserId(userId);
    }

    @DeleteMapping("/{itemId}")
    public void deleteClothingItem(@PathVariable Long itemId, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null) {
            throw new RuntimeException("Unauthorized");
        }
        clothingItemService.deleteItem(userId, itemId);
    }
}
