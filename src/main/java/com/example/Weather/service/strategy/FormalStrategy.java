package com.example.Weather.service.strategy;

import com.example.Weather.dto.weather.WeatherData;
import com.example.Weather.entity.User;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class FormalStrategy implements ClothingStrategy {

    @Override
    public boolean supports(String scene) {
        return "フォーマル".equals(scene);
    }

    @Override
    public String determineOuter(double apparentTemp, WeatherData weather, User user) {
        boolean isFemale = user != null && "female".equalsIgnoreCase(user.getGender());

        if (apparentTemp < 0)
            return isFemale ? "ウールロングコート・ダウンコート" : "チェスターコート、ビジネスダウン";
        if (apparentTemp < 5)
            return "カシミヤコート・ロングウールコート";
        if (apparentTemp < 10)
            return "トレンチコート、ステンカラーコート";
        if (apparentTemp < 15)
            return "トレンチコート、スプリングコート";
        if (apparentTemp < 18)
            return "テーラードジャケット、ブレザー";
        if (apparentTemp < 22)
            return "薄手ジャケット（紺ブレ等）";
        if (apparentTemp < 25)
            return "不要（ワイシャツ・ブラウスのみ）";
        return "不要";
    }

    @Override
    public String determineTop(double apparentTemp, WeatherData weather, User user) {
        boolean isFemale = user != null && "female".equalsIgnoreCase(user.getGender());

        if (apparentTemp < 0)
            return "白ワイシャツ・ボウタイブラウス（＋Vネックセーター）";
        if (apparentTemp < 5)
            return "ワイシャツ・ドレスブラウス（＋ベスト）";
        if (apparentTemp < 10)
            return "長袖ワイシャツ・スタンドカラーブラウス";
        if (apparentTemp < 15)
            return "ドレスシャツ、フリルブラウス";
        if (apparentTemp < 18)
            return "長袖ワイシャツ";
        if (apparentTemp < 22)
            return "長袖ワイシャツ（袖まくり可）";
        if (apparentTemp < 25)
            return "半袖ワイシャツ（クールビズ対応）";
        return "半袖ポロシャツ（ビジネスカジュアル）";
    }

    @Override
    public String determineBottom(double apparentTemp, WeatherData weather, User user) {
        boolean isFemale = user != null && "female".equalsIgnoreCase(user.getGender());
        String bottomBase = isFemale ? "（スラックスまたはタイトスカート）" : "（スーツスラックス）";

        if (apparentTemp < 0)
            return "ウールスラックス" + bottomBase;
        if (apparentTemp < 5)
            return "厚手スラックス" + bottomBase;
        if (apparentTemp < 10)
            return "スラックス、チノパン（センタープレス）";
        if (apparentTemp < 18)
            return "スラックス" + bottomBase;
        if (apparentTemp < 22)
            return "薄手スラックス";
        if (apparentTemp < 28)
            return "サマースラックス（通気性重視）";
        return "サマースラックス";
    }

    @Override
    public String determineAccessories(double apparentTemp, WeatherData weather, User user) {
        boolean isFemale = user != null && "female".equalsIgnoreCase(user.getGender());
        List<String> items = new ArrayList<>();

        // Essential Formal Items
        items.add(isFemale ? "パンプス" : "革靴（黒または茶）");
        if (!isFemale)
            items.add("ネクタイ（結び下げ）");

        if (apparentTemp < 5) {
            items.add("マフラー（無地）");
            items.add("レザー手袋");
        }

        return items.isEmpty() ? "不要" : String.join("、", items);
    }

    @Override
    public List<String> determineAdditionalItems(WeatherData weather, User user) {
        List<String> items = new ArrayList<>();
        items.add("ハンカチ");

        Integer precipProb = weather.getPrecipProbability();
        if (precipProb != null && precipProb >= 30) {
            items.add("折り畳み傘");
        }
        return items;
    }
}
