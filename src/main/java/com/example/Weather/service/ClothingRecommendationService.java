package com.example.Weather.service;

import com.example.Weather.dto.ClothingRecommendationResponse;
import com.example.Weather.dto.ClothingItemResponse;
import com.example.Weather.dto.weather.WeatherData;
import com.example.Weather.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 服装提案サービス
 * 仕様書セクション4, 5に基づく実装
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ClothingRecommendationService {

    private final ApparentTemperatureService apparentTemperatureService;
    private final AIService aiService;
    private final ClothingItemService clothingItemService;

    /**
     * 服装を提案
     */
    public ClothingRecommendationResponse recommendClothing(WeatherData weather, User user) {
        // 体感温度を計算
        double apparentTemp = apparentTemperatureService.calculateApparentTemperature(weather, user);
        
        // 動的に服装を組み合わせ
        String category = determineCategory(apparentTemp);
        ClothingRecommendationResponse.ClothingCategory clothing = buildClothingCombination(apparentTemp, weather, user, category);
        
        // 天候別追加アイテム
        List<String> additionalItems = determineAdditionalItems(weather, user);
        
        // 信頼度スコア
        int confidenceScore = calculateConfidenceScore(weather, user, apparentTemp);
        
        // 警告生成
        List<String> warnings = generateWarnings(weather);

        // クローゼットからの提案を取得
        List<ClothingItemResponse> allClosetItems = (user != null && user.getId() != null) ? 
                clothingItemService.getItemsByUserId(user.getId()) : new ArrayList<>();

        // AIによるアドバイス生成
        String message = aiService.generateClothingRecommendation(weather, user, allClosetItems);

        // クローゼットからタイプ別におすすめ
        List<ClothingItemResponse> closetRecommendations = recommendFromClosetFallback(allClosetItems, category);
        
        // AIが失敗した場合はフォールバックメッセージ
        if (message == null || message.isEmpty() || message.contains("失敗") || message.contains("Error")) {
            message = generateFallbackMessage(confidenceScore, weather);
        }
        
        return ClothingRecommendationResponse.builder()
                .apparentTemperature(Math.round(apparentTemp * 10) / 10.0)
                .actualTemperature(weather.getTemperature())
                .confidenceScore(confidenceScore)
                .clothing(clothing)
                .additionalItems(additionalItems)
                .message(message)
                .warnings(warnings)
                .closetRecommendations(closetRecommendations)
                .build();
    }

    /**
     * AIが失敗した場合のフォールバック用：クローゼットからタイプ一致で選ぶ
     */
    private List<ClothingItemResponse> recommendFromClosetFallback(List<ClothingItemResponse> allItems, String weatherCategory) {
        if (allItems == null || allItems.isEmpty()) return new ArrayList<>();
        
        List<String> targetTypes = getTypesForCategory(weatherCategory);
        
        // タイプまたは特定のキーワードに基づく簡易的なマッチング
        List<ClothingItemResponse> matchedItems = allItems.stream()
                .filter(item -> {
                    String type = item.getType() != null ? item.getType().toLowerCase() : "";
                    return targetTypes.stream().anyMatch(target -> type.contains(target.toLowerCase()));
                })
                .collect(Collectors.toList());

        // カテゴリーごとにグループ化して、各カテゴリー最大2つまでピックアップ
        Map<String, List<ClothingItemResponse>> grouped = matchedItems.stream()
                .collect(Collectors.groupingBy(item -> item.getCategory() != null ? item.getCategory() : "その他"));

        List<ClothingItemResponse> result = new ArrayList<>();
        // 表示順序を固定（アウター -> トップス -> ボトムス -> その他）
        List<String> order = List.of("アウター", "トップス", "ボトムス", "ワンピース", "小物", "その他");
        
        for (String cat : order) {
            if (grouped.containsKey(cat)) {
                result.addAll(grouped.get(cat).stream().limit(2).collect(Collectors.toList()));
            }
        }
        return result;
    }

    private List<String> getTypesForCategory(String category) {
        return switch (category) {
            case "極寒", "厳冬" -> List.of("コート", "ダウン", "裏起毛", "ニット", "セーター", "ジャケット", "マフラー", "手袋", "パンツ", "デニム", "ジーンズ", "スラックス");
            case "冬", "肌寒い" -> List.of("コート", "ジャケット", "パーカー", "セーター", "ニット", "長袖", "ブルゾン", "スウェット", "マフラー", "パンツ", "デニム", "ジーンズ", "スラックス", "スカート");
            case "涼しい", "快適" -> List.of("シャツ", "カーディガン", "ロンT", "パーカー", "ジャケット", "長袖", "ブルゾン", "スウェット", "パンツ", "デニム", "ジーンズ", "スラックス", "チノパン", "スカート");
            case "温暖", "暖かい" -> List.of("Tシャツ", "シャツ", "ブラウス", "半袖", "夏", "ポロシャツ", "帽子", "パンツ", "チノパン", "スカート", "スラックス");
            case "猛暑" -> List.of("Tシャツ", "半袖", "ノースリーブ", "キャミソール", "夏", "タンクトップ", "帽子", "サングラス", "パンツ", "ショートパンツ", "スカート");
            default -> List.of();
        };
    }

    /**
     * 動的に服装を組み合わせる
     */
    private ClothingRecommendationResponse.ClothingCategory buildClothingCombination(double apparentTemp, WeatherData weather, User user, String category) {
        String gender = user != null ? user.getGender() : null;
        String outer = determineOuter(apparentTemp, weather, gender);
        String top = determineTop(apparentTemp, weather, gender);
        String bottom = determineBottom(apparentTemp, weather, gender);
        String accessories = determineAccessories(apparentTemp, weather, gender);
        List<String> layers = buildLayers(apparentTemp, weather, gender);
        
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
     * カテゴリ名を決定
     */
    private String determineCategory(double apparentTemp) {
        if (apparentTemp < 0) return "極寒";
        if (apparentTemp < 5) return "厳冬";
        if (apparentTemp < 10) return "冬";
        if (apparentTemp < 15) return "肌寒い";
        if (apparentTemp < 18) return "涼しい";
        if (apparentTemp < 22) return "快適";
        if (apparentTemp < 25) return "温暖";
        if (apparentTemp < 28) return "暖かい";
        return "猛暑";
    }

    /**
     * アウターを決定（気温 + 風速 + 降水を考慮）
     */
    private String determineOuter(double apparentTemp, WeatherData weather, String gender) {
        boolean isRainy = weather.getPrecipProbability() != null && weather.getPrecipProbability() > 50;
        boolean isWindy = weather.getWindSpeed() != null && weather.getWindSpeed() > 5.0;
        boolean isSnowy = "snow".equalsIgnoreCase(weather.getWeatherCondition());
        boolean isFemale = "female".equalsIgnoreCase(gender);
        
        if (apparentTemp < 0) {
            if (isSnowy) return isFemale ? "撥水ロングダウンコート" : "防寒・防水極厚ダウンジャケット";
            if (isRainy) return "防水防寒中綿コート";
            if (isWindy) return "防風シームレスダウン";
            return "ダウンジャケット、ヘビーアウター";
        } else if (apparentTemp < 5) {
            if (isRainy) return "撥水加工ロングコート";
            if (isWindy) return isFemale ? "防風ウールロングコート" : "防風ウールチェスターコート";
            return isFemale ? "ノーカラーコート、キルティングコート" : "ウールコート、ダッフルコート、ダウン";
        } else if (apparentTemp < 10) {
            if (isRainy) return "マウンテンパーカー（撥水）";
            return isFemale ? "ボアジャケット、ロングコート" : "ライダース、ステンカラーコート、厚手ブルゾン";
        } else if (apparentTemp < 15) {
            if (isRainy) return "レインコート、シェルジャケット";
            return isFemale ? "トレンチコート、マウンテンパーカー" : "デニムジャケット、MA-1、トレンチコート";
        } else if (apparentTemp < 18) {
            if (isRainy) return "コーチジャケット（撥水）";
            return isFemale ? "カーディガン、テーラードジャケット、ブルゾン" : "カーディガン、トラックジャケット、テーラードジャケット";
        } else if (apparentTemp < 22) {
            if (isRainy) return "薄手マウンテンパーカー";
            return isFemale ? "シアージャケット、薄手カーディガン" : "シャツジャケット、薄手カーディガン";
        } else if (apparentTemp < 25) {
            if (isRainy) return isFemale ? "リネンブレンドガウン" : "リネンシャツ（羽織用）";
            return isFemale ? "薄手ストール、カーディガン（冷房対策）" : "不要（冷房対策にカーディガン推奨）";
        } else {
            if (isRainy) return "パッカブルレインポンチョ";
            return "不要";
        }
    }

    /**
     * トップスを決定（気温 + 湿度を考慮）
     */
    private String determineTop(double apparentTemp, WeatherData weather, String gender) {
        boolean isHumid = weather.getHumidity() != null && weather.getHumidity() > 70;
        boolean isFemale = "female".equalsIgnoreCase(gender);
        
        if (apparentTemp < 0) {
            return isFemale ? "厚手タートルニット、ヒートテック" : "極暖ヒートテック、厚手ニット（タートルネック）";
        } else if (apparentTemp < 5) {
            return isFemale ? "カシミヤセーター、長袖ブラウス" : "カシミヤセーター、裏起毛スウェット";
        } else if (apparentTemp < 10) {
            return isFemale ? "ウールニット、タートルネック" : "ウールセーター、スウェットパーカー";
        } else if (apparentTemp < 15) {
            return isFemale ? "ハイゲージニット、ボウタイブラウス" : "オックスフォードシャツ、ネルシャツ、パーカー";
        } else if (apparentTemp < 18) {
            return isFemale ? "カットソー、シャツワンピース" : "ロングスリーブTシャツ、ボーダーT";
        } else if (apparentTemp < 22) {
            return isFemale ? "ブラウス、七分袖カットソー" : "ブロードシャツ、薄手スウェット";
        } else if (apparentTemp < 25) {
            return isFemale ? "サマーニット、シフォンブラウス" : "リネンシャツ、オープンカラーシャツ、半袖T";
        } else if (apparentTemp < 28) {
            if (isHumid) return isFemale ? "フレンチスリーブ、接触冷感トップス" : "吸汗速乾ドライTシャツ、ポロシャツ";
            return isFemale ? "ノースリーブTシャツ、リネンブラウス" : "ビッグシルエットTシャツ、ヘビーウェイトT";
        } else {
            if (isHumid) return isFemale ? "キャミソール、涼感ノースリーブ" : "接触冷感エアリズムT、ノースリーブ";
            return isFemale ? "ノースリーブ、シアートップス" : "機能性Tシャツ、シアサッカーシャツ";
        }
    }

    /**
     * ボトムスを決定（気温を考慮）
     */
    private String determineBottom(double apparentTemp, WeatherData weather, String gender) {
        boolean isFemale = "female".equalsIgnoreCase(gender);
        
        if (apparentTemp < 0) {
            return isFemale ? "裏起毛タイツ＋厚手ロングスカート" : "暖パン、裏起毛デニム、厚手タイツ併用";
        } else if (apparentTemp < 5) {
            return isFemale ? "ウールスカート、コーデュロイパンツ" : "コーデュロイパンツ、厚手スラックス";
        } else if (apparentTemp < 10) {
            return isFemale ? "ロングパンツ、タイトスカート" : "リジッドデニム、ワークパンツ";
        } else if (apparentTemp < 15) {
            return isFemale ? "ワイドパンツ、フレアスカート" : "チノパンツ、カーゴパンツ";
        } else if (apparentTemp < 18) {
            return isFemale ? "ストレートデニム、ロングスカート" : "デニムパンツ、ベイカーパンツ";
        } else if (apparentTemp < 22) {
            return isFemale ? "テーパードパンツ、プリーツスカート" : "スラックス、ジョガーパンツ";
        } else if (apparentTemp < 25) {
            return isFemale ? "リネンパンツ、マキシスカート" : "アンクルパンツ、ライトウェイトパンツ";
        } else if (apparentTemp < 28) {
            return isFemale ? "ショートパンツ、サマードレス" : "ショートパンツ、イージーパンツ";
        } else {
            return isFemale ? "ショートパンツ、軽量素材スカート" : "リネンショーツ、軽量ショートパンツ";
        }
    }

    /**
     * 小物を決定（気温 + 風速 + UV + 降水を考慮）
     */
    private String determineAccessories(double apparentTemp, WeatherData weather, String gender) {
        List<String> items = new ArrayList<>();
        boolean isWindy = weather.getWindSpeed() != null && weather.getWindSpeed() > 5.0;
        boolean isSnowy = "snow".equalsIgnoreCase(weather.getWeatherCondition());
        boolean isFemale = "female".equalsIgnoreCase(gender);
        Integer uvIndex = weather.getUvIndex();
        
        if (apparentTemp < 0) {
            items.add(isFemale ? "大判ストール" : "マフラー");
            items.add("手袋");
            items.add("ニット帽");
            if (isWindy) items.add("耳当て");
            if (isSnowy) items.add("防寒ブーツ");
        } else if (apparentTemp < 5) {
            items.add(isFemale ? "ファーマフラー" : "マフラー");
            items.add("手袋");
            if (isWindy) items.add("ニット帽");
        } else if (apparentTemp < 10) {
            items.add("マフラー（任意）");
            if (isWindy) items.add("薄手手袋");
        } else if (apparentTemp < 15) {
            if (isWindy) items.add(isFemale ? "シルクスカーフ" : "ストール");
        } else if (apparentTemp >= 25) {
            if (uvIndex != null && uvIndex >= 6) {
                items.add(isFemale ? "つば広帽子" : "キャップ");
                items.add("サングラス");
                if (isFemale) items.add("日傘");
            } else if (apparentTemp >= 28) {
                items.add("帽子推奨");
            }
        }
        
        return items.isEmpty() ? "不要" : String.join("、", items);
    }

    /**
     * レイヤリングを構築（気温を考慮）
     */
    private List<String> buildLayers(double apparentTemp, WeatherData weather, String gender) {
        List<String> layers = new ArrayList<>();
        boolean isRainy = weather.getPrecipProbability() != null && weather.getPrecipProbability() > 50;
        boolean isFemale = "female".equalsIgnoreCase(gender);
        
        if (apparentTemp < 0) {
            layers.add(isFemale ? "極暖ヒートテック" : "極暖インナー（ヒートテック等）");
            layers.add(isFemale ? "厚手タートルニット" : "厚手タートルネックセーター");
            if (isRainy) {
                layers.add("防水防寒中綿コート");
            } else {
                layers.add("ダウンジャケット");
            }
        } else if (apparentTemp < 5) {
            layers.add("吸湿発熱インナー");
            layers.add(isFemale ? "アンゴラ・カシミヤセーター" : "カシミヤ・ウールセーター");
            layers.add(isFemale ? "ロングウールコート" : "ウールチェスターコート");
        } else if (apparentTemp < 10) {
            layers.add(isFemale ? "中厚手ブラウス" : "ボタンダウンシャツ");
            layers.add(isFemale ? "Vネックカーディガン" : "ニットベストまたはカーディガン");
            layers.add(isFemale ? "キルティングコート" : "ステンカラーコートまたはマウンテンパーカー");
        } else if (apparentTemp < 15) {
            layers.add(isFemale ? "ロングスリーブTシャツ" : "ロングスリーブTシャツ");
            layers.add(isFemale ? "ニットボレロ" : "スウェットパーカー");
            if (isRainy) {
                layers.add("シェルジャケット（撥水）");
            } else {
                layers.add(isFemale ? "トレンチコート" : "デニムジャケットまたはコーチジャケット");
            }
        } else if (apparentTemp < 18) {
            layers.add(isFemale ? "リブカットソー" : "半袖または長袖Tシャツ");
            layers.add(isFemale ? "薄手カーディガン" : "トラックジャケットまたは薄手カーディガン");
        } else if (apparentTemp < 22) {
            layers.add(isFemale ? "七分袖ブラウス" : "オックスフォードシャツ（袖まくり可）");
        } else if (apparentTemp < 25) {
            layers.add(isFemale ? "フレンチスリーブT" : "半袖Tシャツ");
            layers.add(isFemale ? "シアーシャツ（羽織用）" : "リネンシャツ（冷房対策・羽織用）");
        } else {
            layers.add(isFemale ? "涼感ノースリーブ" : "通気性の良い半袖（機能性素材）");
        }
        
        return layers;
    }

    /**
     * 天候別追加アイテムを決定（仕様書 セクション5）
     */
    private List<String> determineAdditionalItems(WeatherData weather, User user) {
        List<String> items = new ArrayList<>();
        String gender = user != null ? user.getGender() : null;
        boolean isFemale = "female".equalsIgnoreCase(gender);
        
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
                items.add(isFemale ? "レインパンプス" : "防水靴");
                items.add("防水ジャケット");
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
                items.add(isFemale ? "日傘・UVカットカーディガン（必須）" : "帽子・サングラス・日焼け止め（必須）");
            } else if (uvIndex >= 6) {
                items.add(isFemale ? "UVカット手袋・日傘推奨" : "帽子・サングラス推奨");
            } else if (uvIndex >= 3) {
                items.add("帽子（任意）");
            }
        }
        
        // 風対応
        Double windSpeed = weather.getWindSpeed();
        if (windSpeed != null) {
            if (windSpeed >= 15) {
                items.add("しっかりした防風アウター（非常に強い風）");
                if (isFemale) items.add("広がりにくいボトムス推奨");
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
     * フォールバック用メッセージ生成
     */
    private String generateFallbackMessage(int confidenceScore, WeatherData weather) {
        StringBuilder message = new StringBuilder();
        
        // 天候別の優先アドバイス
        boolean isRainy = weather.getPrecipProbability() != null && weather.getPrecipProbability() >= 30;
        boolean isSnowy = "snow".equalsIgnoreCase(weather.getWeatherCondition());
        boolean isWindy = weather.getWindSpeed() != null && weather.getWindSpeed() >= 8.0;
        String condition = weather.getWeatherCondition();
        
        if (isSnowy) {
            message.append("雪が降りやすいため、足元は滑りにくい防水の靴を選び、マフラーや手袋で温かくしてお出かけください。");
        } else if (isRainy) {
            message.append("雨の可能性があるため、折りたたみ傘を鞄に入れておくと安心です。濡れても良い服装や、撥水性のあるアウターがおすすめです。");
        } else if (isWindy) {
            message.append("風が強く吹くため、体感温度が下がります。風を通さないウィンドブレーカーやコートでしっかりと防風対策を。");
        } else if ("clear".equalsIgnoreCase(condition)) {
            message.append("気持ちの良い晴天になります。日差しがある時間は暖かいですが、影に入ると冷えるので調節しやすい格好がベストです。");
        } else if ("cloudy".equalsIgnoreCase(condition)) {
            message.append("どんよりとした曇り空です。日差しが届かず気温以上に寒く感じやすいので、一枚多めに羽織ると快適に過ごせます。");
        } else {
            message.append("今日の天候に合わせた快適な服装をご提案します。");
        }

        // 気温の日較差を考慮
        if (weather.getMaxTemperature() != null && weather.getMinTemperature() != null) {
            double tempDiff = weather.getMaxTemperature() - weather.getMinTemperature();
            if (tempDiff > 8) {
                message.append(" また、朝晩と日中の寒暖差が激しいため、ストールやカーディガンなど、すぐに着脱できるアイテムが活躍します。");
            }
        }
        
        // 最後に信頼度に基づく結び
        message.append(" ");
        if (confidenceScore >= 90) {
            message.append("自信を持ってこの組み合わせをおすすめします！");
        } else if (confidenceScore >= 75) {
            message.append("この服装なら概ね快適に過ごせるはずです。");
        } else {
            message.append("天候が不安定なため、状況に合わせて柔軟に調整できるようにしておくと安心です。");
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
