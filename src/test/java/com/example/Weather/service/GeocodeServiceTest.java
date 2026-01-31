package com.example.Weather.service;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class GeocodeServiceTest {

    @Autowired
    private GeocodeService geocodeService;

    @Test
    void testGeocodeKanji() {
        GeocodeService.GeocodeResult result = geocodeService.geocode("東京");
        assertNotNull(result, "Geocoding for '東京' should not be null");
        assertNotNull(result.getLat(), "Latitude should not be null");
        assertNotNull(result.getLon(), "Longitude should not be null");
        assertTrue(result.getDisplayName().contains("東京") || result.getDisplayName().contains("Tokyo"),
                "Display name should contain '東京' or 'Tokyo'");
    }

    @Test
    void testGeocodeEnglish() {
        GeocodeService.GeocodeResult result = geocodeService.geocode("Tokyo");
        assertNotNull(result, "Geocoding for 'Tokyo' should not be null");
        assertNotNull(result.getLat(), "Latitude should not be null");
        assertNotNull(result.getLon(), "Longitude should not be null");
        assertTrue(result.getDisplayName().contains("Tokyo") || result.getDisplayName().contains("東京"),
                "Display name should contain 'Tokyo' or '東京'");
    }

    @Test
    void testGeocodeYokohama() {
        GeocodeService.GeocodeResult result = geocodeService.geocode("横浜");
        assertNotNull(result);
        assertTrue(result.getDisplayName().contains("横浜") || result.getDisplayName().contains("Yokohama"));
    }

    @Test
    void testGeocodeTakayamaCity() {
        GeocodeService.GeocodeResult result = geocodeService.geocode("高山市");
        assertNotNull(result);
        assertTrue(result.getDisplayName().contains("高山") || result.getDisplayName().contains("Takayama"));
    }

    @Test
    void testGeocodeGarbage() {
        // 適当な文字列や重要度の低い結果が返るはずの入力
        GeocodeService.GeocodeResult result = geocodeService.geocode("asdfghjklqwerty");
        assertNull(result, "Random string should return null due to low importance filtering");
    }
}
