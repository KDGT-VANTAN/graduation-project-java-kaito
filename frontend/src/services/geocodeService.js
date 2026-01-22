// 逆ジオコーディング: 緯度経度から住所を取得
export const geocodeService = {
    async reverseGeocode(lat, lon) {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&language=ja&addressdetails=1`,
                {
                    headers: {
                        'User-Agent': 'WeatherApp/1.0'
                    }
                }
            );

            if (!response.ok) {
                throw new Error('Geocoding failed');
            }

            const data = await response.json();
            
            // 住所の整形
            const address = data.address;
            if (!address) {
                return '位置情報が見つかりません';
            }

            // 日本の場合の住所フォーマット
            const parts = [];
            
            // 都道府県
            if (address.state) {
                parts.push(address.state);
            } else if (address.province) {
                parts.push(address.province);
            }
            
            // 市区町村
            if (address.city) {
                parts.push(address.city);
            } else if (address.county) {
                parts.push(address.county);
            }
            
            // 町域
            if (address.town) {
                parts.push(address.town);
            } else if (address.suburb) {
                parts.push(address.suburb);
            } else if (address.village) {
                parts.push(address.village);
            }
            
            if (parts.length > 0) {
                return parts.join('');
            }

            // 日本以外の場合のフォールバック
            return data.display_name ? data.display_name.split(',').slice(0, 2).join(', ') : `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
        } catch (err) {
            console.error('Reverse geocoding error:', err);
            return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
        }
    }
};
