import React, { useState, useRef } from 'react';
import './CreatePostModal.css';
import { postService } from '../services/postService';
import { geocodeService } from '../services/geocodeService';

const CreatePostModal = ({ isOpen, onClose, onPostCreated }) => {
    // 日本時間の今日の日付（YYYY-MM-DD）を取得
    const today = new Date();
    const jstDate = new Intl.DateTimeFormat('ja-JP', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        timeZone: 'Asia/Tokyo'
    }).format(today).replace(/\//g, '-');

    const [formData, setFormData] = useState({
        imageUrl: '',
        wearDate: jstDate,
        latitude: null,
        longitude: null,
        locationName: '',
        description: '',
        category: '',
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const fileInputRef = useRef(null);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            // プレビュー表示用にURLを生成
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, imageUrl: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const getCurrentLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;
                    
                    try {
                        // 都道府県のみを取得（プライバシー保護）
                        const prefecture = await geocodeService.getPrefecture(lat, lon);
                        
                        if (prefecture) {
                            setFormData(prev => ({
                                ...prev,
                                latitude: lat,
                                longitude: lon,
                                locationName: prefecture,
                            }));
                            console.log('位置情報取得成功:', prefecture);
                        } else {
                            // フォールバック: 緯度経度を使用
                            setFormData(prev => ({
                                ...prev,
                                latitude: lat,
                                longitude: lon,
                                locationName: `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
                            }));
                            console.log('都道府県情報が取得できませんでした');
                        }
                    } catch (error) {
                        console.warn('位置情報処理エラー:', error);
                        // フォールバック: 緯度経度を使用
                        setFormData(prev => ({
                            ...prev,
                            latitude: lat,
                            longitude: lon,
                            locationName: `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
                        }));
                    }
                },
                (error) => {
                    console.warn('位置情報取得エラー:', error);
                    let errorMessage = '位置情報の取得に失敗しました';
                    if (error.code === 1) {
                        errorMessage = 'ユーザーが位置情報を許可していません。ブラウザの設定で許可してください。';
                    } else if (error.code === 2) {
                        errorMessage = '位置情報が利用できません。しばらく待ってからもう一度試してください。';
                    } else if (error.code === 3) {
                        errorMessage = 'タイムアウト。位置情報取得に時間がかかっています。';
                    }
                    setError(errorMessage);
                },
                { timeout: 10000, enableHighAccuracy: false }
            );
        } else {
            setError('ブラウザが位置情報に対応していません');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            let imageUrl = formData.imageUrl;

            // 画像データを使用（Base64エンコード済み、またはURL）
            // ファイルが選択されている場合、DataURLをそのまま使用
            if (imageFile) {
                // imageUrlは既にDataURL形式（handleImageChangeで設定）
                imageUrl = formData.imageUrl;
            }

            // 投稿データを作成
            const postData = {
                ...formData,
                imageUrl: imageFile ? null : formData.imageUrl, // ファイルがある場合はURLは無視（バックエンドで上書き）
            };

            console.log('投稿データ:', postData);

            const newPost = await postService.createPost(postData, imageFile);
            console.log('投稿成功:', newPost);
            onPostCreated(newPost);
            
            // フォームをリセット
            setFormData({
                imageUrl: '',
                wearDate: new Date().toISOString().split('T')[0],
                latitude: null,
                longitude: null,
                locationName: '',
                description: '',
                category: '',
            });
            setImageFile(null);
            onClose();
        } catch (err) {
            console.error('投稿エラー:', err);
            
            // エラーメッセージのパースを試みる
            let displayError = err.message;
            try {
                // SpringのデフォルトJSONエラーの場合
                if (err.message.startsWith('{')) {
                    const errObj = JSON.parse(err.message);
                    displayError = errObj.message || errObj.error || 'エラーが発生しました';
                }
            } catch (e) {
                // パース失敗時はそのまま
            }

            // 1日1回制限のメッセージをより強調
            if (displayError.includes('既に今日の投稿を作成しています')) {
                setError('⚠️ 1日の投稿は1回までです！明日また投稿してくださいね✨');
            } else {
                setError(`エラー: ${displayError}`);
            }
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>新しいコーデを投稿</h2>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                <form onSubmit={handleSubmit} className="post-form">
                    {/* 画像アップロード */}
                    <div className="form-group">
                        <label>コーデ写真</label>
                        <div className="image-upload-area">
                            {formData.imageUrl && (
                                <img src={formData.imageUrl} alt="プレビュー" className="preview-image" />
                            )}
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleImageChange}
                                accept="image/*"
                                style={{ display: 'none' }}
                            />
                            <button
                                type="button"
                                className="upload-btn"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                画像を選択
                            </button>
                        </div>
                    </div>

                    {/* 位置情報 */}
                    <div className="form-group">
                        <label htmlFor="locationName">着用地域</label>
                        <input
                            type="text"
                            id="locationName"
                            name="locationName"
                            placeholder="例: 東京, 渋谷"
                            value={formData.locationName}
                            onChange={handleInputChange}
                        />
                        <button type="button" className="location-btn" onClick={getCurrentLocation}>
                            現在位置を取得
                        </button>
                    </div>

                    {/* カテゴリ */}
                    <div className="form-group">
                        <label htmlFor="category">カテゴリ</label>
                        <select
                            id="category"
                            name="category"
                            value={formData.category}
                            onChange={handleInputChange}
                        >
                            <option value="">選択してください</option>
                            <option value="通勤・通学">通勤・通学</option>
                            <option value="デート">デート</option>
                            <option value="アウトドア">アウトドア</option>
                            <option value="カジュアル">カジュアル</option>
                            <option value="フォーマル">フォーマル</option>
                            <option value="その他">その他</option>
                        </select>
                    </div>

                    {/* 説明 */}
                    <div className="form-group">
                        <label htmlFor="description">コメント・説明</label>
                        <textarea
                            id="description"
                            name="description"
                            placeholder="このコーデについて説明してください..."
                            value={formData.description}
                            onChange={handleInputChange}
                            rows={4}
                        />
                    </div>

                    {/* エラーメッセージ */}
                    {error && <div className="error-message">{error}</div>}

                    {/* ボタン */}
                    <div className="modal-footer">
                        <button type="button" className="cancel-btn" onClick={onClose}>
                            キャンセル
                        </button>
                        <button type="submit" className="submit-btn" disabled={loading}>
                            {loading ? '投稿中...' : '投稿する'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreatePostModal;
