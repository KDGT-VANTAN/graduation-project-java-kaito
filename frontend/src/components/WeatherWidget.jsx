import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { weatherService } from '../services/weatherService';
import { locationService } from '../services/locationService';
import { PREFECTURES } from '../constants/prefectures';
import { authService } from '../services/authService';
import LocationMapPicker from './LocationMapPicker';
import './WeatherWidget.css';

const WeatherWidget = ({ lon: initialLon, lat: initialLat, locationName: initialName, role = 'gps', externalLocations, onLocationsChange }) => {
    const navigate = useNavigate();
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(false); // 初期値はfalseにする
    const [error, setError] = useState(null);
    const [locations, setLocations] = useState([]);
    const [selectedLocation, setSelectedLocation] = useState(null);

    // 外部から地点リストが提供された場合はそちらを使用
    useEffect(() => {
        if (externalLocations) {
            setLocations(externalLocations);
        }
    }, [externalLocations]);

    // 地点管理モーダルの表示状態
    const [showManager, setShowManager] = useState(false);
    const [showMapPicker, setShowMapPicker] = useState(false);
    const [newLocName, setNewLocName] = useState('');
    const [newLocCity, setNewLocCity] = useState('');
    const [isManaging, setIsManaging] = useState(false);
    const [manageError, setManageError] = useState('');
    const [manageSuccess, setManageSuccess] = useState('');

    // 検索候補の状態
    const [searchCandidates, setSearchCandidates] = useState([]);
    const [showCandidates, setShowCandidates] = useState(false);
    const [searchLoading, setSearchLoading] = useState(false);
    const searchTimeoutRef = useRef(null);

    useEffect(() => {
        if (!externalLocations) {
            loadLocations();
        }

        // クリーンアップ: コンポーネント削除時にタイムアウトをクリア
        return () => {
            if (searchTimeoutRef.current) {
                clearTimeout(searchTimeoutRef.current);
            }
        };
    }, []);

    const loadLocations = async () => {
        if (onLocationsChange) {
            onLocationsChange();
            return;
        }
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
        } else if (role !== 'gps' || (initialLat && initialLon)) {
            // GPSロール以外で地点がない、またはGPSロールで初期位置がない場合はローディングを解除
            setLoading(false);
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
            // home ロールの場合、都道府県 + 市区町村を組み合わせる
            let locationQuery = newLocName;
            if (role === 'home' && newLocCity.trim()) {
                locationQuery = `${newLocName}${newLocCity}`;
            }

            // home ロールの場合は primary として登録する
            await locationService.addLocation(locationQuery, role === 'home');
            setNewLocName('');
            setNewLocCity('');
            setSearchCandidates([]);
            setShowCandidates(false);
            setManageSuccess('追加完了！');
            await loadLocations();
            // 3秒後に成功メッセージを消す
            setTimeout(() => setManageSuccess(''), 3000);
        } catch (err) {
            setManageError('地点が見つかりませんでした。別の名称を試してください。');
        } finally {
            setIsManaging(false);
        }
    };

    // 検索候補を取得（デバウンス付き）
    const handleSearchCandidates = async (query) => {
        // 前回のタイムアウトをクリア
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }

        if (!query.trim()) {
            setSearchCandidates([]);
            setShowCandidates(false);
            return;
        }

        setSearchLoading(true);

        // 300ms のデバウンス
        searchTimeoutRef.current = setTimeout(async () => {
            try {
                const candidates = await locationService.searchCandidates(query);
                setSearchCandidates(candidates);
                setShowCandidates(candidates && candidates.length > 0);
            } catch (err) {
                console.error('Search error:', err);
                setSearchCandidates([]);
                setShowCandidates(false);
            } finally {
                setSearchLoading(false);
            }
        }, 300);
    };

    // 候補から選択
    const handleSelectCandidate = (candidate) => {
        setNewLocName(candidate.displayName || candidate.formalAddress);
        setSearchCandidates([]);
        setShowCandidates(false);
    };

    // 地図から地点を選択
    const handleMapLocationSelect = async (mapData) => {
        setShowMapPicker(false);
        setIsManaging(true);
        setManageError('');

        try {
            // 緯度経度と住所を直接送信
            await locationService.addLocationByCoordinates(
                mapData.lat,
                mapData.lon,
                mapData.address,
                role === 'home' // isPrimary
            );
            setManageSuccess('地図から地点を追加しました！');
            await loadLocations();
            setTimeout(() => setManageSuccess(''), 3000);
        } catch (err) {
            console.error('Map location add error:', err);
            setManageError('地点の追加に失敗しました');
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
                    // 名前が座標形式の場合は、formalAddressから短縮名を作成
                    let displayName = primaryLocation.name;
                    if (/^-?\d+\.\d+,/.test(displayName) && primaryLocation.formalAddress) {
                        displayName = cleanAddress(primaryLocation.formalAddress);
                    }
                    nextLoc = {
                        lat: primaryLocation.latitude,
                        lon: primaryLocation.longitude,
                        name: displayName,
                        formalAddress: primaryLocation.formalAddress,
                        id: primaryLocation.id
                    };
                }
            } else if (role === 'fav') {
                if (favoriteLocations.length > 0) {
                    const fav = favoriteLocations[favIndex % favoriteLocations.length];
                    let displayName = fav.name;
                    if (/^-?\d+\.\d+,/.test(displayName) && fav.formalAddress) {
                        displayName = cleanAddress(fav.formalAddress);
                    }
                    nextLoc = {
                        lat: fav.latitude,
                        lon: fav.longitude,
                        name: displayName,
                        formalAddress: fav.formalAddress,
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
        <div className="location-manager-overlay" onClick={(e) => e.stopPropagation()}>
            <div className="manager-header">
                <h4>地点を管理</h4>
                <button className="close-btn" onClick={() => setShowManager(false)}>×</button>
            </div>
            <form className="add-loc-form" onSubmit={handleAddLocation} onClick={(e) => e.stopPropagation()}>
                <div className="location-search-container">
                    <input
                        type="text"
                        placeholder="地点名を入力 (例: 大阪)"
                        value={newLocName}
                        onChange={(e) => {
                            setNewLocName(e.target.value);
                            handleSearchCandidates(e.target.value);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        disabled={isManaging}
                        autoComplete="off"
                    />
                    {(showCandidates || searchLoading) && (
                        <div className="search-candidates-dropdown" onClick={(e) => e.stopPropagation()}>
                            {searchLoading ? (
                                <div className="candidate-item loading">
                                    <div className="candidate-name">検索中...</div>
                                </div>
                            ) : searchCandidates.length > 0 ? (
                                searchCandidates.map((candidate, idx) => (
                                    <div
                                        key={idx}
                                        className="candidate-item"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleSelectCandidate(candidate);
                                        }}
                                    >
                                        <div className="candidate-name">{candidate.displayName}</div>
                                        <div className="candidate-address">{candidate.formalAddress}</div>
                                    </div>
                                ))
                            ) : (
                                <div className="candidate-item no-results">
                                    <div className="candidate-name">見つかりません</div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                <button type="submit" disabled={isManaging || !newLocName.trim()}>
                    {isManaging ? '追加中...' : '追加'}
                </button>
            </form>
            <div className="or-divider">または</div>
            <button
                className="map-search-btn"
                onClick={(e) => {
                    e.stopPropagation();
                    setShowMapPicker(true);
                }}
                disabled={isManaging}
            >
                📍 地図から選択
            </button>
            {manageSuccess && <p className="manage-success-msg">{manageSuccess}</p>}
            {manageError && <p className="manage-error-msg">{manageError}</p>}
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

    const getWeatherIconUrl = (wxCode) => `https://tpf.weathernews.jp/wxicon/152/${wxCode}.png`;

    const calculatePrecipitationProb = (data, mrfData) => {
        if (!data) return 0;
        if (data.pop !== undefined && data.pop !== -99 && data.pop !== null) return data.pop;

        const dailyBasePop = (mrfData && mrfData.pop !== undefined && mrfData.pop !== -99) ? mrfData.pop : 0;
        const prec = data.prec || 0;
        const wx = parseInt(data.wx) || 100;

        if (prec > 0) return prec >= 1.0 ? 100 : 90;

        const isRain = [102, 106, 202, 203, 206, 207, 208, 300, 301, 302, 303, 308, 309, 310, 311].includes(wx);
        const isSnow = [103, 104, 105, 107, 108, 204, 205, 209, 210, 211, 400, 401, 402, 403, 405, 406, 407, 408, 409].includes(wx);

        if (isRain || isSnow) return Math.max(dailyBasePop, 70);
        if ([101, 200, 201].includes(wx) || (wx >= 200 && wx < 300)) return dailyBasePop;
        if (wx === 100) return 0;
        return Math.min(dailyBasePop, 10);
    }

    const getWindDirection = (code) => {
        const directions = {
            1: '北北東', 2: '北東', 3: '東北東', 4: '東',
            5: '東南東', 6: '南東', 7: '南南東', 8: '南',
            9: '南南西', 10: '南西', 11: '西南西', 12: '西',
            13: '西北西', 14: '北西', 15: '北北西', 16: '北'
        };
        return directions[code] || '';
    };

    const handleWeatherClick = () => {
        if (selectedLocation?.lat && selectedLocation?.lon) {
            navigate('/weather-detail', {
                state: {
                    lat: selectedLocation.lat,
                    lon: selectedLocation.lon,
                    locationName: selectedLocation.name,
                    role: role
                }
            });
        }
    };

    // 住所から日本と郵便番号を削除し、順番を逆にして最初・2番目・最後の3つを表示
    const cleanAddress = (address) => {
        if (!address || address === '現在地' || address === '自宅') return address;

        // カンマまたは読点で分割
        const parts = address.replace(/、/g, ',').split(',').map(p => p.trim()).filter(p => p);

        // 不要な要素を除去
        const filteredParts = parts.filter(p => {
            if (p === '日本' || p === 'Japan') return false;
            if (/^\d{3}-?\d{4}$/.test(p)) return false;
            return true;
        });

        if (filteredParts.length <= 1) return filteredParts[0] || address;

        // 逆順にする（広域 -> 詳細）
        const reversed = [...filteredParts].reverse();

        if (reversed.length <= 3) {
            return reversed.join(', ');
        } else {
            return `${reversed[0]}, ${reversed[1]}, ${reversed[reversed.length - 1]}`;
        }
    };

    const renderContent = () => {
        if (error) return <div className="weather-widget error">{error}</div>;

        // 1. 地点がない場合は設定画面を表示
        if (!selectedLocation && !loading) {
            const isLoggedIn = authService.isAuthenticated();
            return (
                <div className="setup-container">
                    {!isLoggedIn ? (
                        <div className="auth-prompt">
                            <p className="setup-hint">ログインして地点を登録</p>
                            <button className="btn-setup" onClick={() => navigate('/')}>
                                ログイン / 新規登録
                            </button>
                        </div>
                    ) : (
                        <>
                            <p className="setup-hint">{role === 'home' ? 'よく使う場所（都道府県）を選んでください' : '気になる地点を追加してください'}</p>
                            <form onSubmit={handleAddLocation} className="quick-add-form">
                                {role === 'home' ? (
                                    <>
                                        <select
                                            value={newLocName}
                                            onChange={(e) => setNewLocName(e.target.value)}
                                            className="quick-add-input"
                                            disabled={isManaging}
                                        >
                                            <option value="">都道府県を選択</option>
                                            {PREFECTURES.map(pref => (
                                                <option key={pref} value={pref}>{pref}</option>
                                            ))}
                                        </select>
                                        {newLocName && (
                                            <input
                                                type="text"
                                                placeholder="市区町村 (例: 渋谷区)"
                                                value={newLocCity}
                                                onChange={(e) => setNewLocCity(e.target.value)}
                                                className="quick-add-input"
                                                disabled={isManaging}
                                            />
                                        )}
                                    </>
                                ) : (
                                    <div className="location-search-container">
                                        <input
                                            type="text"
                                            placeholder="例: 大阪"
                                            value={newLocName}
                                            onChange={(e) => {
                                                setNewLocName(e.target.value);
                                                handleSearchCandidates(e.target.value);
                                            }}
                                            onClick={(e) => e.stopPropagation()}
                                            className="quick-add-input"
                                            disabled={isManaging}
                                            autoComplete="off"
                                        />
                                        {(showCandidates || searchLoading) && (
                                            <div className="search-candidates-dropdown" onClick={(e) => e.stopPropagation()}>
                                                {searchLoading ? (
                                                    <div className="candidate-item loading">
                                                        <div className="candidate-name">検索中...</div>
                                                    </div>
                                                ) : searchCandidates.length > 0 ? (
                                                    searchCandidates.map((candidate, idx) => (
                                                        <div
                                                            key={idx}
                                                            className="candidate-item"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleSelectCandidate(candidate);
                                                            }}
                                                        >
                                                            <div className="candidate-name">{candidate.displayName}</div>
                                                            <div className="candidate-address">{candidate.formalAddress}</div>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="candidate-item no-results">
                                                        <div className="candidate-name">見つかりません</div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                                <button type="submit" className="btn-setup" disabled={isManaging || !newLocName.trim()}>
                                    {isManaging ? '追加中...' : manageSuccess ? '追加完了!' : '追加'}
                                </button>
                            </form>
                            <div className="or-divider-inline">または</div>
                            <button
                                className="map-search-btn-inline"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setShowMapPicker(true);
                                }}
                                disabled={isManaging}
                            >
                                📍 地図から選択
                            </button>
                        </>
                    )}
                    {manageError && <p className="manage-error-msg">{manageError}</p>}
                </div>
            );
        }

        // 2. 読み込み中
        if (selectedLocation && (loading || !weather)) {
            return (
                <div className="loading-content" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                    <div className="spinner"></div>
                    <p style={{ fontSize: '12px', color: '#94a3b8' }}>{selectedLocation?.name}の天気を読み込み中...</p>
                </div>
            );
        }

        // 3. 通常表示
        if (!weather || !weather.wxdata?.[0]) return null;
        const wxData = weather.wxdata[0];
        const currentData = wxData.srf?.[0];
        const todaySummary = wxData.mrf?.[0];
        const dailyForecast = wxData.mrf?.slice(1, 4) || [];

        if (!currentData || !todaySummary) return <div className="error">データが不完全です</div>;

        return (
            <div className="weather-content-wrapper" key={selectedLocation?.id || 'default'}>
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
                        <span>降水: {calculatePrecipitationProb(currentData, todaySummary)}%</span>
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

    return (
        <div className={`weather-widget role-${role} ${!selectedLocation && !loading ? 'placeholder-widget' : ''} ${selectedLocation && (loading || !weather) ? 'loading' : ''}`}
            onClick={handleWeatherClick}
            style={{ cursor: selectedLocation?.lat && selectedLocation?.lon ? 'pointer' : 'default' }}>

            <div className="weather-header-standalone">
                <div className="location-info-main">
                    {role !== 'gps' && (
                        <span className={`card-role-tag role-${role}`}>
                            {role === 'home' ? '自宅' : 'お気に入り'}
                        </span>
                    )}
                    <span className="card-name" title={selectedLocation?.formalAddress || selectedLocation?.name}>
                        {cleanAddress(selectedLocation?.formalAddress || selectedLocation?.name) || (role === 'home' ? '自宅' : role === 'gps' ? '現在地' : '登録地点')}
                    </span>
                    {selectedLocation?.lat && (
                        <a
                            href={`https://www.google.com/maps?q=${selectedLocation.lat},${selectedLocation.lon}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="map-link"
                            title="地図で確認"
                            onClick={(e) => e.stopPropagation()}
                        >
                            📍
                        </a>
                    )}
                </div>

                <div className="header-actions-inline">
                    {role === 'fav' && favoriteLocations.length > 1 && (
                        <button className="fav-cycle-btn-inline" onClick={(e) => { e.stopPropagation(); handleNextFavorite(e); }} title="次の地点へ">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                <path d="M9 18l6-6-6-6" />
                            </svg>
                        </button>
                    )}
                    {role === 'fav' && (
                        <button className="manage-mini-btn" onClick={(e) => { e.stopPropagation(); setShowManager(!showManager); }} title="地点設定">
                            ⚙️
                        </button>
                    )}
                </div>
            </div>

            {/* 地点管理オーバーレイ */}
            {showManager && renderManagerOverlay()}

            {renderContent()}

            {/* 地図ピッカーモーダル */}
            {showMapPicker && (
                <LocationMapPicker
                    onLocationSelect={handleMapLocationSelect}
                    onClose={() => setShowMapPicker(false)}
                />
            )}
        </div>
    );
};

export default WeatherWidget;
