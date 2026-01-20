import { useState, useEffect } from 'react';
import { authService } from '../services/authService';
import './AccountModal.css';

const AccountModal = ({ isOpen, onClose }) => {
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
        if (isOpen) {
            loadUserInfo();
        }
    }, [isOpen]);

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
            // 空文字列をnullに変換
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

    if (!isOpen) return null;

    return (
        <div className="account-modal-overlay" onClick={onClose}>
            <div className="account-modal-content" onClick={e => e.stopPropagation()}>
                <button className="account-modal-close" onClick={onClose}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>

                <div className="account-modal-header">
                    <h2 className="account-modal-title">アカウント情報</h2>
                </div>

                {error && <div className="account-error">{error}</div>}
                {success && <div className="account-success">{success}</div>}

                {isLoading && !userInfo ? (
                    <div className="account-loading">読み込み中...</div>
                ) : (
                    <div className="account-form-container">
                        {/* 読み取り専用フィールド */}
                        <div className="account-section">
                            <h3 className="account-section-title">基本情報</h3>
                            <div className="account-form-group">
                                <label className="account-label">メールアドレス</label>
                                <input
                                    type="email"
                                    className="account-input"
                                    value={userInfo?.email || ''}
                                    disabled
                                />
                            </div>
                            <div className="account-form-group">
                                <label className="account-label">登録日</label>
                                <input
                                    type="text"
                                    className="account-input"
                                    value={userInfo?.createdAt ? new Date(userInfo.createdAt).toLocaleDateString('ja-JP') : ''}
                                    disabled
                                />
                            </div>
                        </div>

                        {/* 編集可能フィールド */}
                        <div className="account-section">
                            <div className="account-section-header">
                                <h3 className="account-section-title">プロフィール</h3>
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
                    </div>
                )}
            </div>
        </div>
    );
};

export default AccountModal;
