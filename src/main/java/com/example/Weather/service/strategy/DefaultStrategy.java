package com.example.Weather.service.strategy;

import com.example.Weather.dto.weather.WeatherData;
import com.example.Weather.entity.User;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class DefaultStrategy implements ClothingStrategy {

    @Override
    public boolean supports(String scene) {
        return scene == null || "すべて".equals(scene) || "".equals(scene);
    }

    @Override
    public String determineOuter(double apparentTemp, WeatherData weather, User user) {
        boolean isFemale = user != null && "female".equalsIgnoreCase(user.getGender());
        // isRainy removed if unused, but let's check if it should be used.
        // Logic currently doesn't use it. Removing as per lint.

        if (apparentTemp < 0)
            return "ダウンジャケット、ヘビーアウター";
        if (apparentTemp < 5)
            return isFemale ? "ノーカラーコート、キルティングコート" : "ウールコート、ダッフルコート、ダウン";
        if (apparentTemp < 10)
            return isFemale ? "ボアジャケット、ロングコート" : "ライダース、ステンカラーコート、厚手ブルゾン";
        if (apparentTemp < 15)
            return isFemale ? "トレンチコート、マウンテンパーカー" : "デニムジャケット、MA-1";
        if (apparentTemp < 18)
            return isFemale ? "カーディガン、テーラードジャケット" : "カーディガン、トラックジャケット";
        if (apparentTemp < 22)
            return isFemale ? "シアージャケット、薄手カーディガン" : "シャツジャケット、薄手カーディガン";
        if (apparentTemp < 25)
            return "不要"; // Default
        return "不要";
    }

    @Override
    public String determineTop(double apparentTemp, WeatherData weather, User user) {
        boolean isFemale = user != null && "female".equalsIgnoreCase(user.getGender());

        if (apparentTemp < 0)
            return isFemale ? "厚手タートルニット、ヒートテック" : "極暖ヒートテック、厚手ニット";
        if (apparentTemp < 5)
            return isFemale ? "カシミヤセーター" : "カシミヤセーター、裏起毛スウェット";
        if (apparentTemp < 10)
            return isFemale ? "ウールニット、タートルネック" : "ウールセーター、スウェットパーカー";
        if (apparentTemp < 15)
            return isFemale ? "ハイゲージニット、ブラウス" : "オックスフォードシャツ、パーカー";
        if (apparentTemp < 18)
            return isFemale ? "カットソー、シャツワンピース" : "ロングスリーブTシャツ";
        if (apparentTemp < 22)
            return isFemale ? "ブラウス、七分袖カットソー" : "ブロードシャツ、薄手スウェット";
        if (apparentTemp < 25)
            return isFemale ? "サマーニット、シフォンブラウス" : "リネンシャツ、ポロシャツ";
        if (apparentTemp < 28)
            return isFemale ? "ノースリーブTシャツ" : "ビッグシルエットTシャツ";
        return isFemale ? "ノースリーブ、キャミソール" : "機能性Tシャツ";
    }

    @Override
    public String determineBottom(double apparentTemp, WeatherData weather, User user) {
        boolean isFemale = user != null && "female".equalsIgnoreCase(user.getGender());

        if (apparentTemp < 0)
            return isFemale ? "裏起毛タイツ＋ロングスカート" : "暖パン、裏起毛デニム";
        if (apparentTemp < 5)
            return isFemale ? "ウールスカート" : "コーデュロイパンツ";
        if (apparentTemp < 10)
            return isFemale ? "ロングパンツ、タイトスカート" : "リジッドデニム";
        if (apparentTemp < 15)
            return isFemale ? "ワイドパンツ、フレアスカート" : "チノパンツ";
        if (apparentTemp < 18)
            return isFemale ? "ストレートデニム、ロングスカート" : "デニムパンツ";
        if (apparentTemp < 22)
            return isFemale ? "テーパードパンツ" : "スラックス、ジョガーパンツ";
        if (apparentTemp < 25)
            return isFemale ? "リネンパンツ" : "アンクルパンツ";
        if (apparentTemp < 28)
            return isFemale ? "ショートパンツ、サマードレス" : "ショートパンツ";
        return isFemale ? "ショートパンツ" : "リネンショーツ";
    }

    @Override
    public String determineAccessories(double apparentTemp, WeatherData weather, User user) {
        List<String> items = new ArrayList<>();
        boolean isWindy = weather.getWindSpeed() != null && weather.getWindSpeed() > 5.0;

        if (apparentTemp < 5) {
            items.add("マフラー");
            items.add("手袋");
        }
        if (isWindy)
            items.add("ウィンドブレーカー（羽織る）");

        if (apparentTemp >= 25)
            items.add("帽子、サングラス");

        return items.isEmpty() ? "不要" : String.join("、", items);
    }

    @Override
    public List<String> determineAdditionalItems(WeatherData weather, User user) {
        List<String> items = new ArrayList<>();
        // Default weather-based items
        Integer precipProb = weather.getPrecipProbability();
        if (precipProb != null) {
            if (precipProb >= 50)
                items.add("傘");
            else if (precipProb >= 30)
                items.add("折り畳み傘");
        }
        return items;
    }
}
