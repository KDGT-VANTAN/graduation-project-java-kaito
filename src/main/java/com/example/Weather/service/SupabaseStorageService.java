package com.example.Weather.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.UUID;

@Slf4j
@Service
public class SupabaseStorageService {

    @Value("${supabase.url}")
    private String supabaseUrl;

    @Value("${supabase.key}")
    private String supabaseKey;

    @Value("${supabase.bucket.closet}")
    private String closetBucket;

    @Value("${supabase.bucket.posts}")
    private String postsBucket;

    @Value("${supabase.bucket.icons}")
    private String iconsBucket;

    private final RestTemplate restTemplate = new RestTemplate();

    public String uploadImage(byte[] imageBytes, String originalFilename, String contentType) {
        // デフォルトでは投稿用バケットを使用（後方互換性のため）
        return uploadImageToBucket(imageBytes, originalFilename, contentType, postsBucket);
    }

    public String uploadIcon(byte[] imageBytes, String originalFilename, String contentType) {
        return uploadImageToBucket(imageBytes, originalFilename, contentType, iconsBucket);
    }

    public String uploadImageToBucket(byte[] imageBytes, String originalFilename, String contentType, String specificBucket) {
        try {
            String fileName = UUID.randomUUID().toString() + "_" + originalFilename;
            String uploadUrl = String.format("%s/storage/v1/object/%s/%s", supabaseUrl, specificBucket, fileName);

            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(supabaseKey);
            headers.set("apikey", supabaseKey);
            headers.setContentType(MediaType.valueOf(contentType));

            HttpEntity<byte[]> entity = new HttpEntity<>(imageBytes, headers);

            ResponseEntity<String> response = restTemplate.exchange(
                    uploadUrl,
                    HttpMethod.POST,
                    entity,
                    String.class
            );

            if (response.getStatusCode().is2xxSuccessful()) {
                // Public URLを構築
                return String.format("%s/storage/v1/object/public/%s/%s", supabaseUrl, specificBucket, fileName);
            } else {
                log.error("Supabase Storageアップロード失敗 (Bucket: {}): {}", specificBucket, response.getBody());
            }
        } catch (Exception e) {
            log.error("Supabase Storageへのアップロード中にエラーが発生しました", e);
        }
        return null;
    }

    public String getClosetBucket() {
        return closetBucket;
    }

    public String getPostsBucket() {
        return postsBucket;
    }
}
