// 逆ジオコーディング: 緯度経度から住所を取得
import { authService } from './authService';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
    ? `${import.meta.env.VITE_API_BASE_URL}/api/user/locations`
    : '/api/user/locations';

export const geocodeService = {
    async reverseGeocode(lat, lon) {
        try {
            // バックエンドのプロキシエンドポイントを使用する
            const token = authService.getToken();
            const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

            const response = await fetch(`${API_BASE_URL}/reverse?lat=${lat}&lon=${lon}`, {
                headers
            });

            if (response.ok) {
                const data = await response.json();
                if (data.displayName) return data.displayName;
            }

            // バックエンドが失敗した場合は外部への直接フェッチを試みる（フォールバック）
            console.warn('Backend reverse geocode failed, trying external');
            return await this.getExternalAddress(lat, lon);
        } catch (err) {
            console.warn('Reverse geocoding error, trying external:', err);
            return await this.getExternalAddress(lat, lon);
        }
    },

    // 外部APIへの直接フォールバック（詳細住所用）
    async getExternalAddress(lat, lon) {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&accept-language=ja`,
                { headers: { 'User-Agent': 'WeatherApp/1.0' } }
            );
            if (!response.ok) return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
            const data = await response.json();
            return data.display_name || `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
        } catch (e) {
            return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
        }
    },

    // 都道府県のみを取得
    async getPrefecture(lat, lon) {
        try {
            const token = authService.getToken();
            const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

            const response = await fetch(`${API_BASE_URL}/reverse?lat=${lat}&lon=${lon}`, {
                headers
            });

            if (!response.ok) {
                // バックエンドが失敗した場合は外部への直接フェッチを試みる（フォールバック）
                return this.getExternalPrefecture(lat, lon);
            }

            const data = await response.json();

            // 住所文字列から都道府県を抽出 (例: "東京都目黒区碑文谷..." -> "東京都")
            const address = data.formalAddress || data.displayName || '';

            // 1. 都道府県名で終わる最初の部分を探す
            const prefMatch = address.match(/[^, ]+(?:東京都|[府道]|(?:京都|大阪)府|.{2,3}県)/);
            if (prefMatch) {
                // さらに、「東京都」「北海道」「大阪府」「京都府」または「〇〇県」の形に絞り込む
                const exactPrefMatch = prefMatch[0].match(/.*(?:東京都|北海道|大阪府|京都府|.{2}県|.{3}県)/);
                if (exactPrefMatch) {
                    // 他の市区町村が混ざっている場合があるため、最後から都道府県を探す
                    const fullString = exactPrefMatch[0];
                    const tailMatch = fullString.match(/(?:東京都|北海道|大阪府|京都府|.{2,3}県)$/);
                    if (tailMatch) return tailMatch[0];
                    return fullString;
                }
            }

            // 2.NominatimのdisplayNameは後ろから順に詳細になる場合があるため、カンマ区切りで後ろから探す
            const parts = address.split(',').map(p => p.trim());
            for (const part of parts) {
                if (part.match(/(?:東京都|北海道|大阪府|京都府|.{2,3}県)$/)) {
                    return part;
                }
            }

            return data.displayName ? data.displayName.split(',')[0] : null;
        } catch (err) {
            console.warn('Backend geocode failed, trying external:', err);
            return this.getExternalPrefecture(lat, lon);
        }
    },

    // 外部APIへの直接フォールバック
    async getExternalPrefecture(lat, lon) {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&language=ja`,
                { headers: { 'User-Agent': 'WeatherApp/1.0' } }
            );
            if (!response.ok) return null;
            const data = await response.json();
            const addr = data.address;
            if (!addr) return null;
            return addr.province || addr.state || addr.region || addr.prefecture || null;
        } catch (e) {
            return null;
        }
    }
};
