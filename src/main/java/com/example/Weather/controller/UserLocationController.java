package com.example.Weather.controller;

import com.example.Weather.entity.UserLocation;
import com.example.Weather.repository.UserLocationRepository;
import com.example.Weather.service.GeocodeService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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

        // 住所から緯度経度を取得
        GeocodeService.GeocodeResult result = geocodeService.geocode(location.getName());
        if (result == null) {
            return ResponseEntity.badRequest().build();
        }

        location.setUserId(userId);
        location.setLatitude(result.getLat());
        location.setLongitude(result.getLon());
        location.setIsPrimary(false); // 手動追加分は Primary にしない

        return ResponseEntity.ok(userLocationRepository.save(location));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLocation(@PathVariable Long id, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        if (userId == null)
            return ResponseEntity.status(401).build();

        userLocationRepository.findById(id).ifPresent(location -> {
            if (userId != null && location.getUserId().equals(userId)) {
                userLocationRepository.delete(location);
            }
        });

        return ResponseEntity.ok().build();
    }
}
