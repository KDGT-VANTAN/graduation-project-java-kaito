package com.example.Weather.service.strategy;

import com.example.Weather.dto.weather.WeatherData;
import com.example.Weather.entity.User;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class CommuteStrategy implements ClothingStrategy {

    @Override
    public boolean supports(String scene) {
        return "通勤・通学".equals(scene);
    }

    @Override
    public String determineOuter(double apparentTemp, WeatherData weather, User user) {
        boolean isFemale = user != null && "female".equalsIgnoreCase(user.getGender());

        if (apparentTemp < 0) {
            return isFemale ? "ウールロングコート・ダウンコート" : "チェスターコート・ビジネスダウン";
        } else if (apparentTemp < 5) {
            return "ウールコート、トレンチコート(ライナー付)";
        } else if (apparentTemp < 10) {
            return "トレンチコート、ステンカラーコート";
        } else if (apparentTemp < 15) {
            return "トレンチコート・スプリングコート";
        } else if (apparentTemp < 18) {
            return "ジャケット・ブレザー";
        } else if (apparentTemp < 22) {
            return "薄手ジャケット";
        } else if (apparentTemp < 25) {
            return "不要（シャツスタイル）";
        } else {
            return "不要";
        }
    }

    @Override
    public String determineTop(double apparentTemp, WeatherData weather, User user) {
        // Enforce mandatory items
        if (apparentTemp < 10)
            return "【制服・スーツ】ブレザー/学ラン＋セーター、スーツジャケット＋ベスト";
        if (apparentTemp < 20)
            return "【制服・スーツ】長袖ワイシャツ・ブラウス";
        return "【制服・スーツ】半袖ワイシャツ・ブラウス（クールビズ）";
    }

    @Override
    public String determineBottom(double apparentTemp, WeatherData weather, User user) {
        // Enforce mandatory items
        return "【制服・スーツ】制服ズボン/スカート、スーツスラックス";
    }

    @Override
    public String determineAccessories(double apparentTemp, WeatherData weather, User user) {
        List<String> items = new ArrayList<>();
        boolean isWindy = weather.getWindSpeed() != null && weather.getWindSpeed() > 5.0;
        boolean isFemale = user != null && "female".equalsIgnoreCase(user.getGender());

        if (apparentTemp < 10) {
            items.add("マフラー");
            if (isWindy)
                items.add("手袋");
        } else if (apparentTemp < 15 && isWindy) {
            items.add("ストール");
        } else if (apparentTemp >= 25 && isFemale && weather.getUvIndex() != null && weather.getUvIndex() >= 6) {
            items.add("日傘");
        }
        return items.isEmpty() ? "不要" : String.join("、", items);
    }

    @Override
    public List<String> determineAdditionalItems(WeatherData weather, User user) {
        List<String> items = new ArrayList<>();
        items.add("ハンカチ");
        items.add("モバイルバッテリー");

        // Common logic will be merged in the service or duplicated?
        // Strategy should return scene-specific additions.
        // BUT the user asked to split the service.
        // Let's rely on the service to add weather-based common items (Umbrella etc) OR
        // include them here?
        // The previous code had "determineAdditionalItems" doing BOTH scene and
        // weather.
        // I will implement Scene specific here, and let the main service add the
        // weather specific ones?
        // Or duplicate the weather logic?
        // Better to put all logic here to be self-contained as requested.

        Integer precipProb = weather.getPrecipProbability();
        if (precipProb != null) {
            if (precipProb >= 50)
                items.add("折り畳み傘");
            else if (precipProb >= 30)
                items.add("折り畳み傘（念のため）");
        }

        return items;
    }
}
