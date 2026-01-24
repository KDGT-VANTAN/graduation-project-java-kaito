package com.example.Weather.service;

import com.example.Weather.dto.weather.WeatherData;
import com.example.Weather.entity.User;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.Period;

/**
 * 体感温度計算サービス
 * 仕様書セクション2に基づく実装
 */
@Slf4j
@Service
public class ApparentTemperatureService {

    /**
     * 体感温度を計算
     * @param weather 天気データ
     * @param user ユーザー情報
     * @return 体感温度 (℃)
     */
    public double calculateApparentTemperature(WeatherData weather, User user) {
        double baseTemperature = weather.getTemperature();
        
        // 体感温度 = 気温 + 湿度補正 + 風速補正 + 個人補正
        double humidityAdjustment = calculateHumidityAdjustment(baseTemperature, weather.getHumidity());
        double windAdjustment = calculateWindAdjustment(baseTemperature, weather.getWindSpeed());
        double personalAdjustment = calculatePersonalAdjustment(user, baseTemperature);
        
        double apparentTemp = baseTemperature + humidityAdjustment + windAdjustment + personalAdjustment;
        
        // 境界処理: -10℃ 〜 45℃
        apparentTemp = Math.max(-10.0, Math.min(45.0, apparentTemp));
        
        log.debug("体感温度計算: 気温={}, 湿度補正={}, 風速補正={}, 個人補正={}, 最終体感温度={}", 
                  baseTemperature, humidityAdjustment, windAdjustment, personalAdjustment, apparentTemp);
        
        return apparentTemp;
    }

    /**
     * 湿度補正を計算
     */
    private double calculateHumidityAdjustment(double temperature, Double humidity) {
        if (humidity == null) return 0.0;
        
        double coefficient;
        if (temperature > 25) {
            coefficient = 0.05;
        } else if (temperature > 15) {
            coefficient = 0.03;
        } else {
            coefficient = 0.02;
        }
        
        return (humidity - 50) * coefficient;
    }

    /**
     * 風速補正を計算
     */
    private double calculateWindAdjustment(double temperature, Double windSpeed) {
        if (windSpeed == null) return 0.0;
        
        double coefficient = temperature < 10 ? 0.6 : 0.3;
        return -windSpeed * coefficient;
    }

    /**
     * 個人補正を計算
     * 個人補正 = 年齢補正 + 感受性補正 + 活動補正 + 代謝補正
     */
    private double calculatePersonalAdjustment(User user, double temperature) {
        double ageAdjustment = calculateAgeAdjustment(user);
        double sensitivityAdjustment = calculateSensitivityAdjustment(user);
        double activityAdjustment = calculateActivityAdjustment(user);
        double metabolismAdjustment = calculateMetabolismAdjustment(user);
        
        return ageAdjustment + sensitivityAdjustment + activityAdjustment + metabolismAdjustment;
    }

    /**
     * 年齢補正
     * < 13歳: -1.5℃
     * > 65歳: +2.0℃
     * それ以外: 0℃
     */
    private double calculateAgeAdjustment(User user) {
        if (user.getBirthday() == null) return 0.0;
        
        int age = Period.between(user.getBirthday(), LocalDate.now()).getYears();
        
        if (age < 13) {
            return -1.5;
        } else if (age > 65) {
            return 2.0;
        }
        return 0.0;
    }

    /**
     * 感受性補正
     * temperatureSensitivity × 0.8℃
     */
    private double calculateSensitivityAdjustment(User user) {
        Integer sensitivity = user.getTemperatureSensitivity();
        if (sensitivity == null) return 0.0;
        
        // -5〜+5の範囲でバリデーション
        sensitivity = Math.max(-5, Math.min(5, sensitivity));
        return sensitivity * 0.8;
    }

    /**
     * 活動補正
     * SEDENTARY: 0℃
     * LIGHT: +1.5℃
     * MODERATE: +2.5℃
     * ACTIVE: +3.5℃
     */
    private double calculateActivityAdjustment(User user) {
        String activityLevel = user.getActivityLevel();
        if (activityLevel == null) return 0.0;
        
        return switch (activityLevel.toUpperCase()) {
            case "LIGHT" -> 1.5;
            case "MODERATE" -> 2.5;
            case "ACTIVE" -> 3.5;
            default -> 0.0; // SEDENTARY or unknown
        };
    }

    /**
     * 代謝補正
     * (baseMetabolismLevel - 3) × 1.0℃
     */
    private double calculateMetabolismAdjustment(User user) {
        Integer metabolismLevel = user.getBaseMetabolismLevel();
        if (metabolismLevel == null) return 0.0;
        
        // 1-5の範囲でバリデーション
        metabolismLevel = Math.max(1, Math.min(5, metabolismLevel));
        return (metabolismLevel - 3) * 1.0;
    }
}
