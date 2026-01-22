package com.example.Weather.service;

import com.example.Weather.dto.ClothingRecommendationResponse;
import com.example.Weather.dto.weather.WeatherData;
import com.example.Weather.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/**
 * 服装提案サービス
 * 仕様書セクション4, 5に基づく実装
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ClothingRecommendationService {

    private final ApparentTemperatureService apparentTemperatureService;

    /**
     * 服装を提案
     */
    public ClothingRecommendationResponse recommendClothing(WeatherData weather, User user) {
        // 体感温度を計算
        double apparentTemp = apparentTemperatureService.calculateApparentTemperature(weather, user);
        
        // 基本服装を決定
        ClothingRecommendationResponse.ClothingCategory clothing = determineClothingCategory(apparentTemp);
        
        // 天候別追加アイテム
        List<String> additionalItems = determineAdditionalItems(weather);
        
        // 信頼度スコア
        int confidenceScore = calculateConfidenceScore(weather, user, apparentTemp);
        
        // メッセージ生成
        String message = generateMessage(confidenceScore, weather);
        
        // 警告生成
        List<String> warnings = generateWarnings(weather);
        
        return ClothingRecommendationResponse.builder()
                .apparentTemperature(Math.round(apparentTemp * 10) / 10.0) // 小数第1位まで
                .actualTemperature(weather.getTemperature())
                .confidenceScore(confidenceScore)
                .clothing(clothing)
                .additionalItems(additionalItems)
                .message(message)
                .warnings(warnings)
                .build();
    }

    /**
     * 体感温度から服装カテゴリを決定（仕様書 セクション4.1）
     */
    private ClothingRecommendationResponse.ClothingCategory determineClothingCategory(double apparentTemp) {
        String category;
        String outer, top, bottom, accessories;
        List<String> layers = new ArrayList<>();
        
        if (apparentTemp < 0) {
            category = "極寒 (< 0℃)";
            outer = "防寒コート、ダウンジャケット";
            top = "厚手セーター、長袖インナー";
            bottom = "厚手パンツ、裏起毛";
            accessories = "マフラー、手袋、ニット帽";
            layers.add("長袖インナー");
            layers.add("厚手セーター");
            layers.add("コート");
        } else if (apparentTemp < 5) {
            category = "厳冬 (0-5℃)";
            outer = "冬コート、ウールコート";
            top = "厚手セーター、長袖シャツ";
            bottom = "長ズボン、厚手素材";
            accessories = "マフラー、手袋";
            layers.add("長袖シャツ");
            layers.add("厚手セーター");
            layers.add("冬コート");
        } else if (apparentTemp < 10) {
            category = "冬 (5-10℃)";
            outer = "コート、ジャケット";
            top = "セーター、長袖シャツ";
            bottom = "長ズボン";
            accessories = "マフラー（任意）";
            layers.add("長袖シャツ");
            layers.add("セーター");
            layers.add("ジャケット");
        } else if (apparentTemp < 15) {
            category = "肌寒い (10-15℃)";
            outer = "ライトジャケット、トレンチコート";
            top = "長袖シャツ、薄手セーター";
            bottom = "長ズボン、チノパン";
            accessories = "不要";
            layers.add("長袖シャツ");
            layers.add("カーディガン");
            layers.add("ライトジャケット");
        } else if (apparentTemp < 18) {
            category = "涼しい (15-18℃)";
            outer = "カーディガン、薄手ジャケット（任意）";
            top = "長袖シャツ";
            bottom = "長ズボン、デニム";
            accessories = "不要";
            layers.add("長袖シャツ");
            layers.add("薄手カーディガン（任意）");
        } else if (apparentTemp < 22) {
            category = "快適 (18-22℃)";
            outer = "薄手カーディガン（任意）";
            top = "長袖シャツ、薄手長袖";
            bottom = "長ズボン、軽めパンツ";
            accessories = "不要";
            layers.add("長袖シャツ");
        } else if (apparentTemp < 25) {
            category = "温暖 (22-25℃)";
            outer = "不要（室内冷房用に薄手羽織推奨）";
            top = "長袖または半袖";
            bottom = "長ズボン、軽めパンツ";
            accessories = "不要";
            layers.add("半袖または長袖");
            layers.add("薄手羽織（室内用）");
        } else if (apparentTemp < 28) {
            category = "暖かい (25-28℃)";
            outer = "不要";
            top = "半袖シャツ、Tシャツ";
            bottom = "軽めパンツ、ハーフパンツ";
            accessories = "帽子（日差しが強い場合）";
            layers.add("半袖");
        } else {
            category = "猛暑 (≥ 28℃)";
            outer = "不要";
            top = "半袖、ノースリーブ、通気性重視";
            bottom = "ハーフパンツ、軽めパンツ";
            accessories = "帽子、サングラス推奨";
            layers.add("半袖・通気性重視");
        }
        
        return ClothingRecommendationResponse.ClothingCategory.builder()
                .category(category)
                .outer(outer)
                .top(top)
                .bottom(bottom)
                .accessories(accessories)
                .layers(layers)
                .build();
    }

    /**
     * 天候別追加アイテムを決定（仕様書 セクション5）
     */
    private List<String> determineAdditionalItems(WeatherData weather) {
        List<String> items = new ArrayList<>();
        
        // 降水対応
        Integer precipProb = weather.getPrecipProbability();
        String condition = weather.getWeatherCondition();
        
        if (condition != null && condition.equalsIgnoreCase("snow")) {
            items.add("防寒ブーツ");
            items.add("防水手袋");
            items.add("滑りにくい靴");
        } else if (precipProb != null) {
            if (precipProb >= 70) {
                items.add("傘（必須）");
                items.add("防水ジャケット");
                items.add("防水靴");
            } else if (precipProb >= 50) {
                items.add("折り畳み傘");
                items.add("防水ジャケット推奨");
            } else if (precipProb >= 30) {
                items.add("折り畳み傘（念のため）");
            }
        }
        
        // UV対応
        Integer uvIndex = weather.getUvIndex();
        if (uvIndex != null) {
            if (uvIndex >= 8) {
                items.add("帽子・サングラス・日焼け止め（必須）");
            } else if (uvIndex >= 6) {
                items.add("帽子・サングラス推奨");
            } else if (uvIndex >= 3) {
                items.add("帽子（任意）");
            }
        }
        
        // 風対応
        Double windSpeed = weather.getWindSpeed();
        if (windSpeed != null) {
            if (windSpeed >= 15) {
                items.add("しっかりした防風アウター（非常に強い風）");
            } else if (windSpeed >= 10) {
                items.add("防風ジャケット（強風注意）");
            } else if (windSpeed >= 5) {
                items.add("風を通しにくいアウター");
            }
        }
        
        return items;
    }

    /**
     * 信頼度スコアを計算（仕様書 セクション7）
     */
    private int calculateConfidenceScore(WeatherData weather, User user, double apparentTemp) {
        int score = 100;
        
        // 体感温度が境界値±2℃以内
        double[] boundaries = {0, 5, 10, 15, 18, 22, 25, 28};
        for (double boundary : boundaries) {
            if (Math.abs(apparentTemp - boundary) <= 2) {
                score -= 15;
                break;
            }
        }
        
        // 降水確率が30-50%
        Integer precipProb = weather.getPrecipProbability();
        if (precipProb != null && precipProb >= 30 && precipProb <= 50) {
            score -= 10;
        }
        
        // ユーザープロフィール不完全
        if (user.getTemperatureSensitivity() == null || 
            user.getActivityLevel() == null ||
            user.getBaseMetabolismLevel() == null) {
            score -= 10;
        }
        
        return Math.max(0, score);
    }

    /**
     * メッセージ生成
     */
    private String generateMessage(int confidenceScore, WeatherData weather) {
        StringBuilder message = new StringBuilder();
        
        // 気温の日較差を考慮
        if (weather.getMaxTemperature() != null && weather.getMinTemperature() != null) {
            double tempDiff = weather.getMaxTemperature() - weather.getMinTemperature();
            if (tempDiff > 10) {
                message.append("日中の気温差が大きいため、脱ぎ着しやすい服装がおすすめです。");
            } else if (tempDiff > 7) {
                message.append("朝晩は冷えるので、羽織るものがあると便利です。");
            }
        }
        
        // 信頼度に基づくメッセージ
        if (message.length() > 0) message.append(" ");
        
        if (confidenceScore >= 90) {
            message.append("この服装がおすすめです");
        } else if (confidenceScore >= 75) {
            message.append("この服装が適していると思われます");
        } else if (confidenceScore >= 60) {
            message.append("参考程度にご検討ください");
        } else {
            message.append("複数のオプションを用意することをおすすめします");
        }
        
        return message.toString();
    }

    /**
     * 警告生成
     */
    private List<String> generateWarnings(WeatherData weather) {
        List<String> warnings = new ArrayList<>();
        
        Integer precipProb = weather.getPrecipProbability();
        if (precipProb != null && precipProb >= 50) {
            warnings.add("雨が降る可能性が高いです");
        }
        
        if (weather.getWeatherCondition() != null && 
            weather.getWeatherCondition().equalsIgnoreCase("snow")) {
            warnings.add("雪道に注意してください");
        }
        
        Double windSpeed = weather.getWindSpeed();
        if (windSpeed != null && windSpeed >= 15) {
            warnings.add("非常に強い風です。傘は使用困難な可能性があります");
        } else if (windSpeed != null && windSpeed >= 10) {
            warnings.add("強風に注意してください");
        }
        
        Integer uvIndex = weather.getUvIndex();
        if (uvIndex != null && uvIndex >= 8) {
            warnings.add("強い紫外線に注意");
        }
        
        return warnings;
    }
}
