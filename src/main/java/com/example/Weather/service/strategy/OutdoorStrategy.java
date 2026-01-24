package com.example.Weather.service.strategy;

import com.example.Weather.dto.weather.WeatherData;
import com.example.Weather.entity.User;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class OutdoorStrategy implements ClothingStrategy {

    @Override
    public boolean supports(String scene) {
        return "スポーツ・アウトドア".equals(scene);
    }

    @Override
    public String determineOuter(double apparentTemp, WeatherData weather, User user) {
        if (apparentTemp < 0)
            return "極厚スポーツダウン・ベンチコート";
        if (apparentTemp < 5)
            return "厚手ダウンジャケット・ベンチコート";
        if (apparentTemp < 10)
            return "軽量ダウン・マウンテンパーカー";
        if (apparentTemp < 15)
            return "ウィンドブレーカー・ソフトシェル";
        if (apparentTemp < 18)
            return "薄手ウィンドブレーカー";
        if (apparentTemp < 22)
            return "薄手パーカー・ジャージ";
        if (apparentTemp < 25)
            return "ラッシュガード・UVカットパーカー";
        return "不要";
    }

    @Override
    public String determineTop(double apparentTemp, WeatherData weather, User user) {
        if (apparentTemp < 18)
            return "【スポーツウェア】長袖ウェア・コンプレッションインナー";
        return "【スポーツウェア】半袖ウェア・吸汗速乾Tシャツ";
    }

    @Override
    public String determineBottom(double apparentTemp, WeatherData weather, User user) {
        if (apparentTemp < 15)
            return "【スポーツウェア】スポーツタイツ＋ショートパンツ、ジョガーパンツ";
        return "【スポーツウェア】ショートパンツ、ハーフパンツ";
    }

    @Override
    public String determineAccessories(double apparentTemp, WeatherData weather, User user) {
        List<String> items = new ArrayList<>();
        if (apparentTemp < 5)
            items.add("スポーツ用手袋・ネックウォーマー");
        if (apparentTemp >= 25)
            items.add("キャップ・サングラス");
        return items.isEmpty() ? "不要" : String.join("、", items);
    }

    @Override
    public List<String> determineAdditionalItems(WeatherData weather, User user) {
        List<String> items = new ArrayList<>();
        items.add("タオル");
        items.add("水分補給の飲み物");
        items.add("着替え（必要に応じて）");

        Integer precipProb = weather.getPrecipProbability();
        if (precipProb != null && precipProb >= 50) {
            items.add("防水ウェア・レインポンチョ");
        }
        return items;
    }
}
