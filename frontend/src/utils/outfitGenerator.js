export const CATEGORY_MAP = {
    TOPS: [
        'Tシャツ', 'ロンT', 'シャツ', 'ブラウス', 'ポロシャツ', 'ニット', 'セーター', 'パーカー', 'スウェット', 'タンクトップ', 'ノースリーブ', 'インナー', 'ヒートテック',
        // Legacy/Combined types for backward compatibility
        'シャツ/ブラウス', 'ニット/セーター', 'スウェット/パーカー', 'タンクトップ/ノースリーブ', 'インナー/ヒートテック'
    ],
    BOTTOMS: [
        'デニム', 'ジーンズ', 'スラックス', 'チノパン', 'ワークパンツ', 'ショートパンツ', 'ロングスカート', 'ミニスカート',
        // Legacy
        'デニム/ジーンズ', 'チノパン/ワークパンツ'
    ],
    OUTER: [
        'コート', 'ダウンジャケット', 'ジャケット', 'ブルゾン', 'カーディガン', 'マウンテンパーカー', 'ベスト',
        // Legacy
        'ダウン'
    ],
    ONE_PIECE: [
        'ワンピース', 'セットアップ', 'ジャージ',
        // Legacy
        'セットアップ/ジャージ'
    ],
    ACCESSORY: [
        'マフラー', '手袋', '帽子', 'サングラス', 'その他',
        // Legacy
        'マフラー/手袋', '帽子/サングラス'
    ]
};

export const REGISTRATION_CATEGORIES = {
    TOPS: ['Tシャツ', 'ロンT', 'シャツ', 'ブラウス', 'ポロシャツ', 'ニット', 'セーター', 'パーカー', 'スウェット', 'タンクトップ', 'ノースリーブ', 'インナー', 'ヒートテック'],
    BOTTOMS: ['デニム', 'ジーンズ', 'スラックス', 'チノパン', 'ワークパンツ', 'ショートパンツ', 'ロングスカート', 'ミニスカート'],
    OUTER: ['コート', 'ダウンジャケット', 'ジャケット', 'ブルゾン', 'カーディガン', 'マウンテンパーカー', 'ベスト'],
    ONE_PIECE: ['ワンピース', 'セットアップ', 'ジャージ'],
    ACCESSORY: ['マフラー', '手袋', '帽子', 'サングラス', 'その他']
};

export const SCENES = ['すべて', '通勤・通学', 'デート', 'スポーツ・アウトドア', 'フォーマル', 'カジュアル'];

// Rule-based Scene Mapping
const SCENE_DEFINITIONS = {
    '通勤・通学': ['シャツ', 'ブラウス', 'スラックス', 'チノパン', 'ジャケット', 'コート', 'カーディガン', 'ニット', 'セーター', 'セットアップ', 'ワンピース'],
    'デート': ['ワンピース', 'スカート', 'ロングスカート', 'ミニスカート', 'ブラウス', 'ニット', 'セーター', 'コート', 'ジャケット', 'マフラー'],
    'スポーツ・アウトドア': ['マウンテンパーカー', 'ダウンジャケット', 'ダウン', 'ベスト', 'パーカー', 'スウェット', 'Tシャツ', 'ロンT', 'デニム', 'ジーンズ', 'ワークパンツ', 'ショートパンツ', 'ジャージ', '帽子', 'サングラス'],
    'フォーマル': ['セットアップ', 'ジャケット', 'スラックス', 'シャツ', 'ブラウス', 'ワンピース', 'コート'],
    'カジュアル': ['Tシャツ', 'ロンT', 'パーカー', 'スウェット', 'デニム', 'ジーンズ', 'チノパン', 'ワークパンツ', 'ブルゾン', 'ダウンジャケット', 'ダウン', 'ベスト', 'ニット', 'セーター', 'ショートパンツ', 'ミニスカート', 'マフラー', '手袋', '帽子']
};

export const getScenesForItem = (item) => {
    if (!item || !item.type) return ['カジュアル']; // Default

    // Check if backend already has tags (future proof)
    if (item.scenes && item.scenes.length > 0) return item.scenes;

    const scenes = [];
    scenes.push('すべて');

    for (const [scene, types] of Object.entries(SCENE_DEFINITIONS)) {
        // Partial match allows for "Checked Shirt" to match "Shirt"
        if (types.some(t => item.type.includes(t))) {
            scenes.push(scene);
        }
    }

    // Fallback: If no specific scene found, at least it is casual
    if (scenes.length === 1) scenes.push('カジュアル');

    return scenes;
};

// Helper to pick item with lowest usage count to promote variety
const getSmartItem = (items, getUsage) => {
    if (!items || items.length === 0) return null;
    if (!getUsage) return items[Math.floor(Math.random() * items.length)];

    // Find min usage
    let minUsage = Infinity;
    for (const item of items) {
        const usage = getUsage(item);
        if (usage < minUsage) minUsage = usage;
    }

    // Filter candidates with min usage
    const candidates = items.filter(item => getUsage(item) === minUsage);
    return candidates[Math.floor(Math.random() * candidates.length)];
};

// Internal helper to generate one raw outfit
// Returns an object { base: [items], outer: item|null, accessory: item|null, key: string }
// key is used for uniqueness (e.g. "TopID-BottomID-OuterID")
const generateSingleOutfitConfig = (categorized, usedKeys = new Set(), getUsage) => {
    const outfitItems = [];

    // Decide base: One-piece (20% chance if available) or Top+Bottom
    const hasOnePiece = categorized.ONE_PIECE.length > 0;
    const hasTopBottom = categorized.TOPS.length > 0 && categorized.BOTTOMS.length > 0;

    let useOnePiece = false;
    if (hasOnePiece && !hasTopBottom) {
        useOnePiece = true;
    } else if (hasOnePiece && hasTopBottom) {
        useOnePiece = Math.random() < 0.2;
    }

    let baseItems = [];
    if (useOnePiece) {
        baseItems.push(getSmartItem(categorized.ONE_PIECE, getUsage));
    } else if (hasTopBottom) {
        // Top + Bottom
        baseItems.push(getSmartItem(categorized.TOPS, getUsage));
        baseItems.push(getSmartItem(categorized.BOTTOMS, getUsage));
    } else {
        // Fallback: Just pick whatever is available if we can't make a full pair
        if (categorized.TOPS.length > 0) baseItems.push(getSmartItem(categorized.TOPS, getUsage));
        else if (categorized.BOTTOMS.length > 0) baseItems.push(getSmartItem(categorized.BOTTOMS, getUsage));
    }

    // Outer (Always include if available)
    let outerItem = null;
    if (categorized.OUTER.length > 0) {
        outerItem = getSmartItem(categorized.OUTER, getUsage);
    }

    // Accessory (30% chance if available)
    let accessoryItem = null;
    if (categorized.ACCESSORY.length > 0 && Math.random() < 0.3) {
        accessoryItem = getSmartItem(categorized.ACCESSORY, getUsage);
    }

    // Checking if we have ANYTHING
    if (baseItems.length === 0 && !outerItem && !accessoryItem) {
        return null;
    }

    // Create a unique key for this combination
    const getItemId = (i) => i.id || i.type; // Best effort

    const baseKey = baseItems.map(getItemId).sort().join('-');
    const outerKey = outerItem ? getItemId(outerItem) : 'no_outer';
    // We generally care about the main look (Base + Outer) for uniqueness.
    const comboKey = `${baseKey}|${outerKey}`;

    if (usedKeys.has(comboKey)) {
        return null; // Duplicate
    }

    return {
        items: [...(outerItem ? [outerItem] : []), ...baseItems, ...(accessoryItem ? [accessoryItem] : [])],
        key: comboKey
    };
};

/**
 * Generate unique outfit sets.
 * @param {Array} items - All closet items
 * @param {number} count - Number of sets to generate (default 3)
 * @returns {Array[]} Array of outfit arrays. e.g. [[Item, Item], [Item, Item, Item]]
 */
export const generateOutfitSets = (items, count = 3) => {
    if (!items || items.length === 0) {
        return [];
    }

    const categorized = {
        TOPS: items.filter(i => CATEGORY_MAP.TOPS.includes(i.type)),
        BOTTOMS: items.filter(i => CATEGORY_MAP.BOTTOMS.includes(i.type)),
        OUTER: items.filter(i => CATEGORY_MAP.OUTER.includes(i.type)),
        ONE_PIECE: items.filter(i => CATEGORY_MAP.ONE_PIECE.includes(i.type)),
        ACCESSORY: items.filter(i => CATEGORY_MAP.ACCESSORY.includes(i.type)),
    };

    const sets = [];
    const usedKeys = new Set();

    // Track usage to promote variety
    const itemUsageCounts = {};
    const getItemId = (i) => i.id || i.type;
    const getUsage = (item) => itemUsageCounts[getItemId(item)] || 0;
    const incrementUsage = (item) => {
        const id = getItemId(item);
        itemUsageCounts[id] = (itemUsageCounts[id] || 0) + 1;
    };

    const maxAttempts = 50; // Avoid infinite loops

    for (let i = 0; i < maxAttempts && sets.length < count; i++) {
        const config = generateSingleOutfitConfig(categorized, usedKeys, getUsage);
        if (config) {
            sets.push(config.items);
            usedKeys.add(config.key);
            // Mark items as used
            config.items.forEach(incrementUsage);
        }
    }

    return sets;
};

// Legacy single generator wrapper (backward compatibility or simple use)
export const generateOutfit = (items) => {
    const sets = generateOutfitSets(items, 1);
    return sets.length > 0 ? sets[0] : null;
};
