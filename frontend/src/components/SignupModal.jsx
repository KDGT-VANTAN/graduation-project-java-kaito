import { useState } from 'react';
import { authService } from '../services/authService';
import './SignupModal.css';

const SignupModal = ({ isOpen, onClose }) => {
    const [formData, setFormData] = useState({
        nickname: '',
        email: '',
        password: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);

    if (!isOpen) return null;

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

        try {
            const data = await authService.register(formData.nickname, formData.email, formData.password);
            console.log('Registered successfully:', data);

            setIsSuccess(true);
            // Close modal on success is handled by the user clicking close or after a timeout
        } catch (err) {
            console.error('Registration error:', err);
            setError(err.message || 'エラーが発生しました。もう一度お試しください。');
        } finally {
            setIsLoading(false);
        }
    };

    const handleClose = () => {
        setIsSuccess(false);
        setFormData({ nickname: '', email: '', password: '' });
        setError('');
        onClose();
    };

    return (
        <div className="signup-modal-overlay" onClick={handleClose}>
            <div className="signup-modal-content" onClick={e => e.stopPropagation()}>
                <button className="signup-modal-close" onClick={handleClose}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>

                <div className="signup-modal-header">
                    <h2 className="signup-modal-title">アカウント作成</h2>
                </div>

                {isSuccess ? (
                    <div className="signup-success-message">
                        <h3>登録メールを送信しました</h3>
                        <p>{formData.email} 宛に確認メールを送信しました。メール内のリンクをクリックして登録を完了してください。</p>
                        <button className="signup-submit-btn" onClick={handleClose}>閉じる</button>
                    </div>
                ) : (
                    <>
                        {error && <div className="signup-error">{error}</div>}

                        <div className="signup-form-container">
                            <div className="signup-form-group">
                                <label className="signup-label" htmlFor="nickname">ニックネーム</label>
                                <input
                                    type="text"
                                    id="nickname"
                                    name="nickname"
                                    className="signup-input"
                                    value={formData.nickname}
                                    onChange={handleChange}
                                    placeholder="ニックネーム"
                                />
                            </div>
                            <div className="signup-form-group">
                                <label className="signup-label" htmlFor="email">メールアドレス</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    className="signup-input"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="email@example.com"
                                />
                            </div>
                            <div className="signup-form-group">
                                <label className="signup-label" htmlFor="password">パスワード</label>
                                <input
                                    type="password"
                                    id="password"
                                    name="password"
                                    className="signup-input"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="6文字以上"
                                />
                            </div>

                            <button
                                type="button"
                                className="signup-submit-btn"
                                onClick={handleSubmit}
                                disabled={isLoading}
                            >
                                {isLoading ? '登録中...' : '登録する'}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default SignupModal;
