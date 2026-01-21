import { useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import './Account.css';

function Account() {
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(null);
    const [formData, setFormData] = useState({
        nickname: '',
        birthday: '',
        height: '',
        gender: '',
        location: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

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
                location: data.location || ''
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
                location: formData.location || null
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
                location: userInfo.location || ''
            });
        }
        setIsEditing(false);
        setError('');
        setSuccess('');
    };

    return (
        <div className="account-page">
            <Header />
            <main className="account-main">
                <div className="account-container">
                    <div className="account-header-section">
                        <h1 className="account-page-title">アカウント設定</h1>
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
                                    <div className="account-info-item">
                                        <label className="account-info-label">認証方法</label>
                                        <div className="account-info-value">{userInfo?.provider || 'local'}</div>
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
                                            <label className="account-label">現在地</label>
                                            <input
                                                type="text"
                                                name="location"
                                                className="account-input"
                                                value={formData.location}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                                placeholder="例: 東京都"
                                            />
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

                            {/* 登録地点マネージャー */}
                            <LocationManager />
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

// 別コンポーネントとして抽出
function LocationManager() {
    const [locations, setLocations] = useState([]);
    const [newLocationName, setNewLocationName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        loadLocations();
    }, []);

    const loadLocations = async () => {
        try {
            const data = await locationService.getLocations();
            setLocations(data);
        } catch (err) {
            console.error('Failed to load locations:', err);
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
                <input
                    type="text"
                    className="account-input"
                    placeholder="例: 大阪府, 札幌市..."
                    value={newLocationName}
                    onChange={(e) => setNewLocationName(e.target.value)}
                    disabled={isLoading}
                />
                <button type="submit" className="account-edit-btn" disabled={isLoading || !newLocationName.trim()}>
                    {isLoading ? '登録中...' : '追加'}
                </button>
            </form>
            {error && <div className="account-error" style={{ marginTop: '10px' }}>{error}</div>}

            <div className="location-list">
                {locations.filter(l => !l.isPrimary).map(loc => (
                    <div key={loc.id} className="location-item">
                        <span className="location-item-name">{loc.name}</span>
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
        </div>
    );
}

import { locationService } from '../services/locationService';
export default Account;
