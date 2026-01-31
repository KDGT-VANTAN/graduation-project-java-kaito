package com.example.Weather.service.strategy;

import com.example.Weather.dto.weather.WeatherData;
import com.example.Weather.entity.User;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class CasualStrategy implements ClothingStrategy {

    @Override
    public boolean supports(String scene) {
        return "カジュアル".equals(scene);
    }

    @Override
    public String determineOuter(double apparentTemp, WeatherData weather, User user) {
        boolean isFemale = user != null && "female".equalsIgnoreCase(user.getGender());

        if (apparentTemp < 0)
            return "厚手ダウンジャケット、ボアコート";
        if (apparentTemp < 5)
            return isFemale ? "ムートンコート、キルティングコート" : "中綿ブルゾン、ムートンジャケット";
        if (apparentTemp < 10)
            return isFemale ? "ボアジャケット、ショートコート" : "MA-1、コーチジャケット";
        if (apparentTemp < 15)
            return isFemale ? "デニムジャケット、マウンテンパーカー" : "デニムジャケット、スタジャン";
        if (apparentTemp < 18)
            return isFemale ? "薄手カーディガン、オーバーシャツ" : "パーカー、カーディガン";
        if (apparentTemp < 22)
            return isFemale ? "シアーシャツ、薄手パーカー" : "シャツジャケット、薄手スウェット";
        if (apparentTemp < 25)
            return "不要（冷房対策に薄手羽織物）";
        return "不要";
    }

    @Override
    public String determineTop(double apparentTemp, WeatherData weather, User user) {
        boolean isFemale = user != null && "female".equalsIgnoreCase(user.getGender());

        if (apparentTemp < 0)
            return "裏起毛スウェット、厚手ニット";
        if (apparentTemp < 5)
            return "タートルネックニット、スウェットパーカー";
        if (apparentTemp < 10)
            return "カレッジスウェット、モヘアニット";
        if (apparentTemp < 15)
            return isFemale ? "ボリュームスリーブブラウス、ロンT" : "オックスフォードシャツ、ロンT";
        if (apparentTemp < 18)
            return "ボーダーTシャツ、ロゴスウェット";
        if (apparentTemp < 22)
            return "七分袖Tシャツ、オックスフォードシャツ";
        if (apparentTemp < 25)
            return "半袖Tシャツ、オープンカラーシャツ";
        if (apparentTemp < 28)
            return "ビッグシルエットTシャツ、リンガーT";
        return "吸汗速乾Tシャツ、タンクトップ";
    }

    @Override
    public String determineBottom(double apparentTemp, WeatherData weather, User user) {
        boolean isFemale = user != null && "female".equalsIgnoreCase(user.getGender());

        if (apparentTemp < 0)
            return "コーデュロイパンツ、裏起毛デニム";
        if (apparentTemp < 5)
            return "ワイドデニム、カーゴパンツ";
        if (apparentTemp < 10)
            return isFemale ? "ロングフレアスカート、コーデュロイパンツ" : "ベイカーパンツ、リジッドデニム";
        if (apparentTemp < 15)
            return "ストレートデニム、ワイドパンツ";
        if (apparentTemp < 18)
            return "チノパンツ、スウェットパンツ";
        if (apparentTemp < 22)
            return isFemale ? "プリーツスカート、ジョガーパンツ" : "アンクルパンツ、ジョガーパンツ";
        if (apparentTemp < 25)
            return "ライトウェイトデニム、リネンパンツ";
        if (apparentTemp < 28)
            return "ショートパンツ、ハーフパンツ";
        return "ショートパンツ、ナイロンショーツ";
    }

    @Override
    public String determineAccessories(double apparentTemp, WeatherData weather, User user) {
        List<String> items = new ArrayList<>();
        items.add("スニーカー（NIKE/Adidas等）");

        if (apparentTemp < 5) {
            items.add("ニット帽");
            items.add("ニットマフラー");
        } else if (apparentTemp >= 25) {
            items.add("キャップ");
            items.add("サングラス（ファッション用）");
        }

        return items.isEmpty() ? "不要" : String.join("、", items);
    }

    @Override
    public List<String> determineAdditionalItems(WeatherData weather, User user) {
        List<String> items = new ArrayList<>();
        items.add("エコバッグ");

        Integer precipProb = weather.getPrecipProbability();
        if (precipProb != null && precipProb >= 40) {
            items.add("デザイン傘・折りたたみ傘");
        }

        return items;
    }
}
