import { useState, useEffect, useMemo } from 'react';
import { weatherService } from '../services/weatherService';
import { locationService } from '../services/locationService';
import { authService } from '../services/authService';
import './WeatherWidget.css';

const WeatherWidget = ({ lon: initialLon, lat: initialLat, locationName: initialName, role = 'gps' }) => {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [locations, setLocations] = useState([]);
    const [selectedLocation, setSelectedLocation] = useState(null);

    // 地点管理モーダルの表示状態
    const [showManager, setShowManager] = useState(false);
    const [newLocName, setNewLocName] = useState('');
    const [isManaging, setIsManaging] = useState(false);
    const [manageError, setManageError] = useState('');

    useEffect(() => {
        loadLocations();
    }, []);

    const loadLocations = async () => {
        if (!authService.isAuthenticated()) return;
        try {
            const data = await locationService.getLocations();
            setLocations(data);
        } catch (err) {
            console.error('Failed to load user locations:', err);
        }
    };

    useEffect(() => {
        if (selectedLocation?.lat && selectedLocation?.lon) {
            fetchWeather(selectedLocation.lat, selectedLocation.lon);
        }
    }, [selectedLocation?.lat, selectedLocation?.lon, selectedLocation?.id]);

    const fetchWeather = async (lat, lon) => {
        try {
            setError(null);
            setLoading(true);
            const data = await weatherService.getWeather(lat, lon);
            setWeather(data);
        } catch (err) {
            console.error('Weather fetch error:', err);
            setError('天気情報を取得できませんでした');
        } finally {
            setLoading(false);
        }
    };

    // 地点追加処理
    const handleAddLocation = async (e) => {
        e.preventDefault();
        if (!newLocName.trim()) return;
        setIsManaging(true);
        setManageError('');
        try {
            await locationService.addLocation(newLocName);
            setNewLocName('');
            await loadLocations();
        } catch (err) {
            setManageError('地点が見つかりませんでした。別の名称を試してください。');
        } finally {
            setIsManaging(false);
        }
    };

    // 地点削除処理
    const handleDeleteLocation = async (id, e) => {
        e.stopPropagation();
        try {
            await locationService.deleteLocation(id);
            await loadLocations();
        } catch (err) {
            console.error('Delete error:', err);
        }
    };

    // ロールに基づいた地点選択
    const [favIndex, setFavIndex] = useState(0);

    // locationsの変化があった時だけ再計算
    const { primaryLocation, favoriteLocations } = useMemo(() => ({
        primaryLocation: locations.find(l => l.isPrimary),
        favoriteLocations: locations.filter(l => !l.isPrimary)
    }), [locations]);

    useEffect(() => {
        const updateSelected = () => {
            let nextLoc = null;
            if (role === 'gps') {
                nextLoc = { lat: initialLat, lon: initialLon, name: '現在地', id: 'gps' };
            } else if (role === 'home') {
                if (primaryLocation) {
                    nextLoc = {
                        lat: primaryLocation.latitude,
                        lon: primaryLocation.longitude,
                        name: primaryLocation.name,
                        id: primaryLocation.id
                    };
                }
            } else if (role === 'fav') {
                if (favoriteLocations.length > 0) {
                    const fav = favoriteLocations[favIndex % favoriteLocations.length];
                    nextLoc = {
                        lat: fav.latitude,
                        lon: fav.longitude,
                        name: fav.name,
                        id: fav.id
                    };
                }
            }

            // オブジェクトが実際に変更されたかチェックして無限ループを防ぐ
            setSelectedLocation(prev => {
                if (!prev && !nextLoc) return null;
                if (prev && nextLoc &&
                    prev.lat === nextLoc.lat &&
                    prev.lon === nextLoc.lon &&
                    prev.id === nextLoc.id) {
                    return prev;
                }
                return nextLoc;
            });
        };
        updateSelected();
    }, [role, initialLat, initialLon, primaryLocation, favoriteLocations, favIndex]);

    const handleNextFavorite = (e) => {
        e.stopPropagation();
        setFavIndex((prev) => (prev + 1) % favoriteLocations.length);
    };

    const renderManagerOverlay = () => (
        <div className="location-manager-overlay">
            <div className="manager-header">
                <h4>地点を管理</h4>
                <button className="close-btn" onClick={() => setShowManager(false)}>×</button>
            </div>
            <form className="add-loc-form" onSubmit={handleAddLocation}>
                <input
                    type="text"
                    placeholder="地点名を入力 (例: 大阪)"
                    value={newLocName}
                    onChange={(e) => setNewLocName(e.target.value)}
                    disabled={isManaging}
                />
                <button type="submit" disabled={isManaging || !newLocName.trim()}>追加</button>
            </form>
            <div className="managed-list">
                {locations.filter(l => !l.isPrimary).map(loc => (
                    <div key={loc.id} className="managed-item">
                        <span>{loc.name}</span>
                        <button onClick={(e) => handleDeleteLocation(loc.id, e)}>削除</button>
                    </div>
                ))}
            </div>
        </div>
    );

    if (loading && !weather) return <div className="weather-widget loading">天気を読み込み中...</div>;

    // 自宅や登録地点が未設定の場合の表示
    if (!selectedLocation && !loading) {
        return (
            <div className="weather-widget placeholder-widget">
                <div className="weather-header-standalone">
                    <span className="card-name">{role === 'home' ? '自宅' : '登録地点'}</span>
                </div>
                <div className="placeholder-content">
                    <p>{role === 'home' ? '自宅未設定' : '登録地点がありません'}</p>
                    <form className="quick-add-form" onSubmit={handleAddLocation}>
                        <input
                            type="text"
                            placeholder={role === 'home' ? "例: 世田谷区 (自宅)" : "例: 大阪 (登録地点)"}
                            value={newLocName}
                            onChange={(e) => setNewLocName(e.target.value)}
                            className="quick-add-input"
                        />
                        <button type="submit" className="btn-setup" disabled={isManaging || !newLocName.trim()}>
                            {isManaging ? '追加中...' : '追加'}
                        </button>
                    </form>
                    {manageError && <p className="quick-add-error">{manageError}</p>}
                    {role === 'home' && (
                        <button className="link-btn-mini" onClick={() => window.location.href = '/account'}>
                            プロフィール設定へ
                        </button>
                    )}
                </div>
            </div>
        );
    }

    if (error) return <div className="weather-widget error">{error}</div>;
    if (!weather || !weather.wxdata || weather.wxdata.length === 0) return null;

    // 気象データの抽出
    const wxData = weather.wxdata?.[0];
    if (!wxData) return null;

    const currentData = wxData.srf?.[0];
    const todaySummary = wxData.mrf?.[0];
    const dailyForecast = wxData.mrf?.slice(1, 4) || [];

    if (!currentData || !todaySummary) {
        return <div className="weather-widget error">データが不完全です</div>;
    }

    const getWeatherIconUrl = (wxCode) => `https://tpf.weathernews.jp/wxicon/152/${wxCode}.png`;

    const getWindDirection = (code) => {
        const directions = {
            1: '北北東', 2: '北東', 3: '東北東', 4: '東',
            5: '東南東', 6: '南東', 7: '南南東', 8: '南',
            9: '南南西', 10: '南西', 11: '西南西', 12: '西',
            13: '西北西', 14: '北西', 15: '北北西', 16: '北'
        };
        return directions[code] || '';
    };

    return (
        <div className={`weather-widget role-${role}`}>
            <div className="weather-header-standalone">
                <span className="card-name">{selectedLocation?.name || '---'}</span>
                {role === 'fav' && favoriteLocations.length > 1 && (
                    <button className="fav-cycle-btn-inline" onClick={handleNextFavorite}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                            <path d="M9 18l6-6-6-6" />
                        </svg>
                    </button>
                )}
                {role === 'fav' && <button className="manage-mini-btn" onClick={() => setShowManager(!showManager)}>⚙️</button>}
            </div>

            {/* 地点管理オーバーレイ */}
            {showManager && renderManagerOverlay()}

            <div className="weather-current">
                <div className="weather-main">
                    <div className="temp-container">
                        <span className="weather-temp">{currentData.temp}°C</span>
                        <div className="weather-highlow">
                            <span className="high">最高 {todaySummary.maxtemp}°</span>
                            <span className="low">最低 {todaySummary.mintemp}°</span>
                        </div>
                    </div>
                    <img
                        src={getWeatherIconUrl(currentData.wx)}
                        alt="weather icon"
                        className="weather-img"
                    />
                </div>
                <div className="weather-details">
                    <span>湿度: {currentData.rhum}%</span>
                    <span>風: {getWindDirection(currentData.wnddir)} {currentData.wndspd}m/s</span>
                </div>
            </div>

            <div className="weather-forecast">
                {dailyForecast.map((forecast, index) => (
                    <div key={index} className="forecast-item">
                        <span className="forecast-date">
                            {new Date(forecast.date).toLocaleDateString('ja-JP', { weekday: 'short' })}
                        </span>
                        <img
                            src={getWeatherIconUrl(forecast.wx)}
                            alt="forecast icon"
                            className="forecast-img"
                        />
                        <div className="forecast-temps">
                            <span className="temp-max">{forecast.maxtemp}°</span>
                            <span className="temp-min">{forecast.mintemp}°</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default WeatherWidget;
