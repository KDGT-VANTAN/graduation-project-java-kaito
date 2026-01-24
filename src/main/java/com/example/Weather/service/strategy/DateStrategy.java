package com.example.Weather.service.strategy;

import com.example.Weather.dto.weather.WeatherData;
import com.example.Weather.entity.User;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class DateStrategy implements ClothingStrategy {

    @Override
    public boolean supports(String scene) {
        return "デート".equals(scene);
    }

    @Override
    public String determineOuter(double apparentTemp, WeatherData weather, User user) {
        boolean isFemale = user != null && "female".equalsIgnoreCase(user.getGender());
        // Similar to Default but slightly more stylish suggestions if we wanted
        if (apparentTemp < 5)
            return isFemale ? "ウールロングコート、ダウンコート" : "チェスターコート、ダウンジャケット";
        if (apparentTemp < 10)
            return "トレンチコート、ステンカラーコート";
        if (apparentTemp < 15)
            return "トレンチコート、ライダース";
        if (apparentTemp < 20)
            return "ジャケット、カーディガン";
        return "不要";
    }

    @Override
    public String determineTop(double apparentTemp, WeatherData weather, User user) {
        boolean isFemale = user != null && "female".equalsIgnoreCase(user.getGender());
        if (apparentTemp < 10)
            return isFemale ? "きれいめニット、タートルネック" : "ニット、セーター";
        if (apparentTemp < 20)
            return isFemale ? "ブラウス、カーディガン" : "シャツ、カーディガン";
        if (apparentTemp < 25)
            return isFemale ? "サマーニット、シフォンブラウス" : "ポロシャツ、シャツ";
        return isFemale ? "ノースリーブ、ワンピース" : "Tシャツ（きれいめ）";
    }

    @Override
    public String determineBottom(double apparentTemp, WeatherData weather, User user) {
        boolean isFemale = user != null && "female".equalsIgnoreCase(user.getGender());
        if (apparentTemp < 15)
            return isFemale ? "ロングスカート、ワイドパンツ" : "スラックス、チノパン";
        return isFemale ? "フレアスカート、ワンピース" : "スラックス、ジーンズ（きれいめ）";
    }

    @Override
    public String determineAccessories(double apparentTemp, WeatherData weather, User user) {
        List<String> items = new ArrayList<>();
        boolean isFemale = user != null && "female".equalsIgnoreCase(user.getGender());

        // Mandatory for Date
        items.add(isFemale ? "アクセサリー類（ネックレス/ピアス等）" : "アクセサリー類（腕時計等）");

        if (apparentTemp < 10)
            items.add("マフラー");
        return String.join("、", items);
    }

    @Override
    public List<String> determineAdditionalItems(WeatherData weather, User user) {
        List<String> items = new ArrayList<>();
        items.add("ハンカチ");
        items.add("モバイルバッテリー");
        items.add("ミントタブレット");

        Integer precipProb = weather.getPrecipProbability();
        if (precipProb != null && precipProb >= 30) {
            items.add("折り畳み傘（スマートなもの）");
        }
        return items;
    }
}
