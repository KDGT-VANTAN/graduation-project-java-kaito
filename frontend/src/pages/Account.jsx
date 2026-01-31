import { useState, useEffect, useRef } from 'react';
import { authService } from '../services/authService';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import SideMenu from '../components/SideMenu';
import { locationService } from '../services/locationService';
import LocationMapPicker from '../components/LocationMapPicker';
import './Account.css';

const Account = () => {
    const navigate = useNavigate();
    const currentUserId = localStorage.getItem('userId');
    const [userInfo, setUserInfo] = useState(null);
    const [formData, setFormData] = useState({
        nickname: '',
        birthday: '',
        height: '',
        gender: '',
        temperatureSensitivity: '',
        activityLevel: '',
        baseMetabolismLevel: '',
        clothingSize: '',
        stylePreference: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isUploadingIcon, setIsUploadingIcon] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const fileInputRef = useRef(null);

    useEffect(() => {
        // ログインチェック
        if (!authService.isAuthenticated()) {
            navigate('/');
            return;
        }
        loadUserInfo();
    }, [navigate]);

    const loadUserInfo = async () => {
        setIsLoading(true);
        setError('');
        try {
            const data = await authService.getUserProfile();
            setUserInfo(data);
            setFormData({
                nickname: data.nickname || '',
                birthday: data.birthday || '',
                height: data.height || '',
                gender: data.gender || '',
                temperatureSensitivity: data.temperatureSensitivity ?? '',
                activityLevel: data.activityLevel || '',
                baseMetabolismLevel: data.baseMetabolismLevel ?? '',
                clothingSize: data.clothingSize || '',
                stylePreference: data.stylePreference || ''
            });
        } catch (err) {
            console.error('Failed to load user info:', err);
            setError(err.message || 'ユーザー情報の読み込みに失敗しました');
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setSuccess('');

        try {
            const updateData = {
                nickname: formData.nickname || null,
                birthday: formData.birthday || null,
                height: formData.height ? parseInt(formData.height) : null,
                gender: formData.gender || null,
                temperatureSensitivity: formData.temperatureSensitivity !== '' ? parseInt(formData.temperatureSensitivity) : null,
                activityLevel: formData.activityLevel || null,
                baseMetabolismLevel: formData.baseMetabolismLevel !== '' ? parseInt(formData.baseMetabolismLevel) : null,
                clothingSize: formData.clothingSize || null,
                stylePreference: formData.stylePreference || null
            };

            const updated = await authService.updateUserProfile(updateData);
            setUserInfo(updated);
            setIsEditing(false);
            setSuccess('プロフィールを更新しました！');

            // 成功メッセージを3秒後に消す
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Update error:', err);
            setError(err.message || '更新に失敗しました');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancel = () => {
        if (userInfo) {
            setFormData({
                nickname: userInfo.nickname || '',
                birthday: userInfo.birthday || '',
                height: userInfo.height || '',
                gender: userInfo.gender || '',
                temperatureSensitivity: userInfo.temperatureSensitivity ?? '',
                activityLevel: userInfo.activityLevel || '',
                baseMetabolismLevel: userInfo.baseMetabolismLevel ?? '',
                clothingSize: userInfo.clothingSize || '',
                stylePreference: userInfo.stylePreference || ''
            });
        }
        setIsEditing(false);
        setError('');
        setSuccess('');
    };

    const handleIconClick = () => {
        fileInputRef.current?.click();
    };

    const handleIconChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // ファイル形式チェック
        if (!file.type.startsWith('image/')) {
            setError('画像ファイルを選択してください');
            return;
        }

        // サイズチェック (5MB)
        if (file.size > 5 * 1024 * 1024) {
            setError('ファイルサイズは5MB以下にしてください');
            return;
        }

        setIsUploadingIcon(true);
        setError('');
        setSuccess('');

        try {
            const updated = await authService.updateUserIcon(file);
            setUserInfo(updated);
            setSuccess('アイコンを更新しました！');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Icon upload error:', err);
            setError(err.message || 'アイコンのアップロードに失敗しました');
        } finally {
            setIsUploadingIcon(false);
        }
    };

    return (
        <div className="account-page">
            <Header />
            <SideMenu />
            <main className="account-main">
                <div className="account-container">
                    <div className="account-header-section">                        <button 
                            className="back-to-profile-btn"
                            onClick={() => navigate(`/user/${currentUserId}`)}
                        >
                            ← プロフィールに戻る
                        </button>                        <h1 className="account-page-title">アカウント設定</h1>
                        <p className="account-page-subtitle">プロフィール情報を管理</p>
                    </div>

                    {error && <div className="account-error">{error}</div>}
                    {success && <div className="account-success">{success}</div>}

                    {isLoading && !userInfo ? (
                        <div className="account-loading">読み込み中...</div>
                    ) : (
                        <div className="account-content">
                            {/* 基本情報カード */}
                            <div className="account-card">
                                <h2 className="account-card-title">基本情報</h2>
                                <div className="account-info-grid">
                                    <div className="account-info-item">
                                        <label className="account-info-label">メールアドレス</label>
                                        <div className="account-info-value">{userInfo?.email || '未設定'}</div>
                                    </div>
                                    <div className="account-info-item">
                                        <label className="account-info-label">登録日</label>
                                        <div className="account-info-value">
                                            {userInfo?.createdAt ? new Date(userInfo.createdAt).toLocaleDateString('ja-JP') : '未設定'}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* プロフィール編集カード */}
                            <div className="account-card">
                                <div className="account-card-header">
                                    <h2 className="account-card-title">プロフィール</h2>
                                    {!isEditing && (
                                        <button
                                            className="account-edit-btn"
                                            onClick={() => setIsEditing(true)}
                                        >
                                            編集
                                        </button>
                                    )}
                                </div>

                                <div className="account-profile-image-section">
                                    <div className="account-avatar-wrapper" onClick={handleIconClick}>
                                        {userInfo?.iconUrl ? (
                                            <img src={userInfo.iconUrl} alt="User Icon" className="account-avatar-img" />
                                        ) : (
                                            <div className="account-avatar-placeholder">
                                                {userInfo?.nickname?.charAt(0) || '?'}
                                            </div>
                                        )}
                                        <div className="account-avatar-overlay">
                                            <span>📷</span>
                                        </div>
                                        {isUploadingIcon && <div className="account-avatar-loading">...</div>}
                                    </div>
                                    <input 
                                        type="file" 
                                        ref={fileInputRef} 
                                        onChange={handleIconChange} 
                                        style={{ display: 'none' }} 
                                        accept="image/*"
                                    />
                                    <p className="account-avatar-hint">クリックしてアイコンを変更</p>
                                </div>

                                <form onSubmit={handleSubmit}>
                                    <div className="account-form-grid">
                                        <div className="account-form-group">
                                            <label className="account-label">ニックネーム</label>
                                            <input
                                                type="text"
                                                name="nickname"
                                                className="account-input"
                                                value={formData.nickname}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                                placeholder="ニックネームを入力"
                                            />
                                        </div>

                                        <div className="account-form-group">
                                            <label className="account-label">誕生日</label>
                                            <input
                                                type="date"
                                                name="birthday"
                                                className="account-input"
                                                value={formData.birthday}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                            />
                                        </div>

                                        <div className="account-form-group">
                                            <label className="account-label">身長 (cm)</label>
                                            <input
                                                type="number"
                                                name="height"
                                                className="account-input"
                                                value={formData.height}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                                placeholder="例: 170"
                                            />
                                        </div>

                                        <div className="account-form-group">
                                            <label className="account-label">性別</label>
                                            <select
                                                name="gender"
                                                className="account-input"
                                                value={formData.gender}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                            >
                                                <option value="">選択してください</option>
                                                <option value="male">男性</option>
                                                <option value="female">女性</option>
                                                <option value="other">その他</option>
                                            </select>
                                        </div>

                                        <div className="account-form-group">
                                            <label className="account-label">暑さ・寒さの感じ方 <span className="required-badge">服装提案に必要</span></label>
                                            <select
                                                name="temperatureSensitivity"
                                                className="account-input"
                                                value={formData.temperatureSensitivity}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                            >
                                                <option value="">選択してください</option>
                                                <option value="-5">とても寒がり</option>
                                                <option value="-3">寒がり</option>
                                                <option value="-1">やや寒がり</option>
                                                <option value="0">普通</option>
                                                <option value="1">やや暑がり</option>
                                                <option value="3">暑がり</option>
                                                <option value="5">とても暑がり</option>
                                            </select>
                                        </div>

                                        <div className="account-form-group">
                                            <label className="account-label">普段の活動量 <span className="required-badge">服装提案に必要</span></label>
                                            <select
                                                name="activityLevel"
                                                className="account-input"
                                                value={formData.activityLevel}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                            >
                                                <option value="">選択してください</option>
                                                <option value="SEDENTARY">ほとんど動かない（デスクワーク中心）</option>
                                                <option value="LIGHT">軽く動く（立ち仕事や家事程度）</option>
                                                <option value="MODERATE">よく動く（営業や軽い運動）</option>
                                                <option value="ACTIVE">とても活発（スポーツや肉体労働）</option>
                                            </select>
                                        </div>

                                        <div className="account-form-group">
                                            <label className="account-label">汗のかきやすさ <span className="required-badge">服装提案に必要</span></label>
                                            <select
                                                name="baseMetabolismLevel"
                                                className="account-input"
                                                value={formData.baseMetabolismLevel}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                            >
                                                <option value="">選択してください</option>
                                                <option value="1">汗をかきにくい</option>
                                                <option value="2">あまり汗をかかない</option>
                                                <option value="3">普通</option>
                                                <option value="4">汗をかきやすい</option>
                                                <option value="5">とても汗をかきやすい</option>
                                            </select>
                                        </div>

                                        <div className="account-form-group">
                                            <label className="account-label">服のサイズ</label>
                                            <select
                                                name="clothingSize"
                                                className="account-input"
                                                value={formData.clothingSize}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                            >
                                                <option value="">選択してください</option>
                                                <option value="XS">XS</option>
                                                <option value="S">S</option>
                                                <option value="M">M</option>
                                                <option value="L">L</option>
                                                <option value="XL">XL</option>
                                                <option value="XXL">XXL</option>
                                            </select>
                                        </div>

                                        <div className="account-form-group">
                                            <label className="account-label">好みのスタイル</label>
                                            <select
                                                name="stylePreference"
                                                className="account-input"
                                                value={formData.stylePreference}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                            >
                                                <option value="">選択してください</option>
                                                <option value="CASUAL">カジュアル</option>
                                                <option value="FORMAL">フォーマル</option>
                                                <option value="SPORTY">スポーティ</option>
                                                <option value="MINIMAL">ミニマル</option>
                                            </select>
                                        </div>

                                    </div>

                                    {isEditing && (
                                        <div className="account-button-group">
                                            <button
                                                type="button"
                                                className="account-cancel-btn"
                                                onClick={handleCancel}
                                                disabled={isLoading}
                                            >
                                                キャンセル
                                            </button>
                                            <button
                                                type="submit"
                                                className="account-submit-btn"
                                                disabled={isLoading}
                                            >
                                                {isLoading ? '保存中...' : '保存する'}
                                            </button>
                                        </div>
                                    )}
                                </form>
                            </div>

                            {/* 自宅登録カード */}
                            <HomeLocationCard />

                            {/* 登録地点マネージャー */}
                            <LocationManager />
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

function HomeLocationCard() {
    const [homeLocation, setHomeLocation] = useState(null);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [searchCandidates, setSearchCandidates] = useState([]);
    const [showCandidates, setShowCandidates] = useState(false);
    const [searchLoading, setSearchLoading] = useState(false);
    const [showMapPicker, setShowMapPicker] = useState(false);
    const searchTimeoutRef = useRef(null);

    useEffect(() => {
        loadHomeLocation();
        
        return () => {
            if (searchTimeoutRef.current) {
                clearTimeout(searchTimeoutRef.current);
            }
        };
    }, []);

    const loadHomeLocation = async () => {
        setIsLoading(true);
        setError('');
        setSuccess('');
        try {
            const data = await locationService.getLocations();
            const primary = data.find(loc => loc.isPrimary);
            setHomeLocation(primary || null);
        } catch (err) {
            console.error('Failed to load home location:', err);
            setError('自宅情報の取得に失敗しました');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearchCandidates = async (query) => {
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }

        if (!query.trim()) {
            setSearchCandidates([]);
            setShowCandidates(false);
            return;
        }

        setSearchLoading(true);
        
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

    const handleSelectCandidate = (candidate) => {
        setInputValue(candidate.displayName || candidate.formalAddress);
        setSearchCandidates([]);
        setShowCandidates(false);
    };

    const handleMapLocationSelect = async (mapData) => {
        setShowMapPicker(false);
        setIsLoading(true);
        setError('');
        setSuccess('');
        
        try {
            const result = await locationService.addLocationByCoordinates(
                mapData.lat, 
                mapData.lon, 
                mapData.address,
                true
            );
            
            setSuccess('地図から自宅を登録しました');
            await loadHomeLocation();
        } catch (err) {
            console.error('Map location add error:', err);
            setError(err.response?.data?.message || '自宅の登録に失敗しました');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!inputValue.trim()) return;

        setIsLoading(true);
        setError('');
        setSuccess('');
        try {
            await locationService.addLocation(inputValue.trim(), true);
            setSuccess('自宅を登録しました');
            setInputValue('');
            setSearchCandidates([]);
            setShowCandidates(false);
            await loadHomeLocation();
        } catch (err) {
            console.error('Home register error:', err);
            setError('自宅の登録に失敗しました（住所を確認してください）');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!homeLocation) return;
        setIsLoading(true);
        setError('');
        setSuccess('');
        try {
            await locationService.deleteLocation(homeLocation.id);
            setHomeLocation(null);
            setSuccess('自宅登録を削除しました');
        } catch (err) {
            console.error('Home delete error:', err);
            setError('自宅の削除に失敗しました');
        } finally {
            setIsLoading(false);
        }
    };

    const formattedHomeName = homeLocation?.formalAddress || homeLocation?.name;
    const hasCoordinates = homeLocation?.latitude !== undefined && homeLocation?.latitude !== null
        && homeLocation?.longitude !== undefined && homeLocation?.longitude !== null;

    return (
        <div className="account-card">
            <div className="account-card-header">
                <h2 className="account-card-title">自宅の登録</h2>
                {homeLocation && (
                    <button
                        className="location-delete-btn"
                        onClick={handleDelete}
                        disabled={isLoading}
                    >
                        削除
                    </button>
                )}
            </div>
            <p className="account-card-desc">自宅を登録すると、天気取得の初期地点として利用できます。</p>

            {error && <div className="account-error">{error}</div>}
            {success && <div className="account-success">{success}</div>}

            {homeLocation ? (
                <div className="home-location-box">
                    <div className="home-location-label">登録済みの自宅</div>
                    <div className="home-location-value">{formattedHomeName}</div>
                    {hasCoordinates && (
                        <div className="home-location-meta">
                            <span>緯度: {homeLocation.latitude.toFixed(4)}</span>
                            <span>経度: {homeLocation.longitude.toFixed(4)}</span>
                        </div>
                    )}
                </div>
            ) : (
                <p className="empty-msg">まだ自宅が登録されていません。</p>
            )}

            <form className="location-add-form" onSubmit={handleSubmit}>
                <div className="location-search-container-account">
                    <input
                        type="text"
                        className="account-input"
                        placeholder="例: 東京都千代田区丸の内"
                        value={inputValue}
                        onChange={(e) => {
                            setInputValue(e.target.value);
                            handleSearchCandidates(e.target.value);
                        }}
                        disabled={isLoading}
                        autoComplete="off"
                    />
                    {(showCandidates || searchLoading) && (
                        <div className="search-candidates-dropdown-account">
                            {searchLoading ? (
                                <div className="candidate-item-account loading">
                                    <div className="candidate-name">検索中...</div>
                                </div>
                            ) : searchCandidates.length > 0 ? (
                                searchCandidates.map((candidate, idx) => (
                                    <div 
                                        key={idx} 
                                        className="candidate-item-account"
                                        onClick={() => handleSelectCandidate(candidate)}
                                    >
                                        <div className="candidate-name">{candidate.displayName}</div>
                                        <div className="candidate-address">{candidate.formalAddress}</div>
                                    </div>
                                ))
                            ) : (
                                <div className="candidate-item-account no-results">
                                    <div className="candidate-name">見つかりません</div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                <button type="submit" className="account-edit-btn" disabled={isLoading || !inputValue.trim()}>
                    {isLoading ? '登録中...' : homeLocation ? '更新する' : '登録する'}
                </button>
            </form>
            <div className="or-divider-account">または</div>
            <button 
                className="map-search-btn-account" 
                onClick={() => setShowMapPicker(true)}
                disabled={isLoading}
            >
                📍 地図から選択
            </button>
            
            {showMapPicker && (
                <LocationMapPicker
                    onLocationSelect={handleMapLocationSelect}
                    onClose={() => setShowMapPicker(false)}
                />
            )}
        </div>
    );
}

// 別コンポーネントとして抽出
function LocationManager() {
    const [locations, setLocations] = useState([]);
    const [newLocationName, setNewLocationName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [searchCandidates, setSearchCandidates] = useState([]);
    const [showCandidates, setShowCandidates] = useState(false);
    const [searchLoading, setSearchLoading] = useState(false);
    const [showMapPicker, setShowMapPicker] = useState(false);
    const searchTimeoutRef = useRef(null);

    useEffect(() => {
        loadLocations();
        
        return () => {
            if (searchTimeoutRef.current) {
                clearTimeout(searchTimeoutRef.current);
            }
        };
    }, []);

    const loadLocations = async () => {
        try {
            const data = await locationService.getLocations();
            setLocations(data);
        } catch (err) {
            console.error('Failed to load locations:', err);
        }
    };

    const handleSearchCandidates = async (query) => {
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }

        if (!query.trim()) {
            setSearchCandidates([]);
            setShowCandidates(false);
            return;
        }

        setSearchLoading(true);
        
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

    const handleSelectCandidate = (candidate) => {
        setNewLocationName(candidate.displayName || candidate.formalAddress);
        setSearchCandidates([]);
        setShowCandidates(false);
    };

    const handleMapLocationSelect = async (mapData) => {
        setShowMapPicker(false);
        setIsLoading(true);
        setError('');
        
        try {
            // 緯度経度と住所を直接送信
            await locationService.addLocationByCoordinates(
                mapData.lat, 
                mapData.lon, 
                mapData.address,
                false // isPrimary
            );
            await loadLocations();
        } catch (err) {
            console.error('Map location add error:', err);
            setError('地点の登録に失敗しました');
        } finally {
            setIsLoading(false);
        }
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!newLocationName.trim()) return;

        setIsLoading(true);
        setError('');
        try {
            await locationService.addLocation(newLocationName);
            setNewLocationName('');
            setSearchCandidates([]);
            setShowCandidates(false);
            await loadLocations();
        } catch (err) {
            setError('地点の登録に失敗しました（住所が正しくない可能性があります）');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await locationService.deleteLocation(id);
            await loadLocations();
        } catch (err) {
            console.error('Delete error:', err);
        }
    };

    return (
        <div className="account-card">
            <h2 className="account-card-title">お気に入り地点の管理</h2>
            <p className="account-card-desc">よく行く場所や、天気を知りたい場所を登録できます。</p>

            <form className="location-add-form" onSubmit={handleAdd}>
                <div className="location-search-container-account">
                    <input
                        type="text"
                        className="account-input"
                        placeholder="例: 大阪府, 札幌市..."
                        value={newLocationName}
                        onChange={(e) => {
                            setNewLocationName(e.target.value);
                            handleSearchCandidates(e.target.value);
                        }}
                        disabled={isLoading}
                        autoComplete="off"
                    />
                    {(showCandidates || searchLoading) && (
                        <div className="search-candidates-dropdown-account">
                            {searchLoading ? (
                                <div className="candidate-item-account loading">
                                    <div className="candidate-name">検索中...</div>
                                </div>
                            ) : searchCandidates.length > 0 ? (
                                searchCandidates.map((candidate, idx) => (
                                    <div 
                                        key={idx} 
                                        className="candidate-item-account"
                                        onClick={() => handleSelectCandidate(candidate)}
                                    >
                                        <div className="candidate-name">{candidate.displayName}</div>
                                        <div className="candidate-address">{candidate.formalAddress}</div>
                                    </div>
                                ))
                            ) : (
                                <div className="candidate-item-account no-results">
                                    <div className="candidate-name">見つかりません</div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                <button type="submit" className="account-edit-btn" disabled={isLoading || !newLocationName.trim()}>
                    {isLoading ? '登録中...' : '追加'}
                </button>
            </form>

            <div className="or-divider-account">または</div>
            <button 
                className="map-search-btn-account" 
                onClick={() => setShowMapPicker(true)}
                disabled={isLoading}
            >
                📍 地図から選択
            </button>

            {error && <div className="account-error" style={{ marginTop: '10px' }}>{error}</div>}

            {locations.filter(l => !l.isPrimary).length > 0 && (
                <div className="registered-locations-header">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                    </svg>
                    <span>登録済み地点 ({locations.filter(l => !l.isPrimary).length}件)</span>
                </div>
            )}

            <div className="location-list">
                {locations.filter(l => !l.isPrimary).map(loc => (
                    <div key={loc.id} className="location-item registered">
                        <div className="location-item-content">
                            <svg className="location-item-icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                            </svg>
                            <div className="location-item-info">
                                <span className="location-item-name">{loc.formalAddress || loc.name}</span>
                                {loc.formalAddress && loc.name !== loc.formalAddress && (
                                    <span className="location-item-address">{loc.name}</span>
                                )}
                            </div>
                        </div>
                        <button className="location-delete-btn" onClick={() => handleDelete(loc.id)}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                            </svg>
                        </button>
                    </div>
                ))}
                {locations.filter(l => !l.isPrimary).length === 0 && (
                    <p className="empty-msg">登録されている地点はありません。</p>
                )}
            </div>
            
            {showMapPicker && (
                <LocationMapPicker
                    onLocationSelect={handleMapLocationSelect}
                    onClose={() => setShowMapPicker(false)}
                />
            )}
        </div>
    );
}
export default Account;
