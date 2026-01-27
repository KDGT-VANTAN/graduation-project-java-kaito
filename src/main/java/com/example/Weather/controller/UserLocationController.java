package com.example.Weather.controller;

import com.example.Weather.entity.UserLocation;
import com.example.Weather.repository.UserLocationRepository;
import com.example.Weather.service.GeocodeService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/user/locations")
@RequiredArgsConstructor
public class UserLocationController {

    private final UserLocationRepository userLocationRepository;
    private final GeocodeService geocodeService;

    @GetMapping
    public ResponseEntity<List<UserLocation>> getLocations(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null)
            return ResponseEntity.status(401).build();

        return ResponseEntity.ok(userLocationRepository.findByUserId(userId));
    }

    @PostMapping
    public ResponseEntity<UserLocation> addLocation(@RequestBody UserLocation location, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null)
            return ResponseEntity.status(401).build();

        log.info("Adding location for user {}: name={}, lat={}, lon={}, isPrimary={}", 
            userId, location.getName(), location.getLatitude(), location.getLongitude(), location.getIsPrimary());

        location.setUserId(userId);

        // 緯度経度が既に設定されている場合（マップから選択した場合）
        if (location.getLatitude() != null && location.getLongitude() != null) {
            log.info("Location has coordinates, performing reverse geocoding");
            // 緯度経度から住所を取得
            if (location.getFormalAddress() == null) {
                GeocodeService.GeocodeResult result = geocodeService.reverseGeocode(
                    location.getLatitude(), 
                    location.getLongitude()
                );
                if (result != null) {
                    log.info("Reverse geocode result: displayName={}, formalAddress={}", 
                        result.getDisplayName(), result.getFormalAddress());
                    location.setFormalAddress(result.getFormalAddress());
                    // nameが未設定か、座標形式の場合はdisplayNameを設定
                    if (location.getName() == null || 
                        location.getName().trim().isEmpty() || 
                        location.getName().matches("^-?\\d+\\.\\d+,.*")) {
                        location.setName(result.getDisplayName());
                    }
                } else {
                    log.warn("Reverse geocoding failed for lat={}, lon={}", 
                        location.getLatitude(), location.getLongitude());
                }
            }
        } else {
            log.info("Location has no coordinates, performing geocoding from name");
            // 住所から緯度経度を取得（従来の処理）
            GeocodeService.GeocodeResult result = geocodeService.geocode(location.getName());
            if (result == null) {
                log.error("Geocoding failed for name: {}", location.getName());
                return ResponseEntity.badRequest().build();
            }
            location.setLatitude(result.getLat());
            location.setLongitude(result.getLon());
            location.setFormalAddress(result.getFormalAddress());
        }

        // もし Primary として登録しようとしているなら、既存の Primary を解除する
        if (Boolean.TRUE.equals(location.getIsPrimary())) {
            List<UserLocation> existing = userLocationRepository.findByUserId(userId);
            for (UserLocation loc : existing) {
                if (Boolean.TRUE.equals(loc.getIsPrimary())) {
                    loc.setIsPrimary(false);
                    userLocationRepository.save(loc);
                }
            }
        }

        UserLocation saved = userLocationRepository.save(location);
        log.info("Location saved successfully: id={}, name={}", saved.getId(), saved.getName());
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLocation(@PathVariable Long id, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null)
            return ResponseEntity.status(401).build();

        if (id != null) {
            userLocationRepository.findById(id).ifPresent(location -> {
                if (location.getUserId().equals(userId)) {
                    userLocationRepository.delete(location);
                }
            });
        }

        return ResponseEntity.ok().build();
    }

    @GetMapping("/search")
    public ResponseEntity<List<GeocodeService.GeocodeResult>> searchLocations(@RequestParam String query) {
        if (query == null || query.trim().isEmpty()) {
            return ResponseEntity.ok(new java.util.ArrayList<>());
        }
        List<GeocodeService.GeocodeResult> candidates = geocodeService.searchCandidates(query);
        return ResponseEntity.ok(candidates);
    }

    @GetMapping("/reverse")
    public ResponseEntity<GeocodeService.GeocodeResult> reverseGeocode(@RequestParam Double lat, @RequestParam Double lon) {
        GeocodeService.GeocodeResult result = geocodeService.reverseGeocode(lat, lon);
        if (result == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(result);
    }
}
