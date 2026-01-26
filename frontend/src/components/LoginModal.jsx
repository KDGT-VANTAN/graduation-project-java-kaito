import { useState } from 'react';
import { authService } from '../services/authService';
import './LoginModal.css';

const LoginModal = ({ isOpen, onClose, onLoginSuccess }) => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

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
            const response = await authService.login(formData.email, formData.password);
            
            if (response.email_verification_required) {
                setError('メールアドレスの確認が完了していません。送信されたメールを確認してください。');
                return;
            }

            console.log('Logged in successfully:', response);

            // フォームをクリア
            setFormData({ email: '', password: '' });

            // 成功コールバック
            if (onLoginSuccess) {
                onLoginSuccess(response);
            }

            onClose();
        } catch (err) {
            console.error('Login error:', err);
            setError(err.message || 'ログインに失敗しました。もう一度お試しください。');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-modal-overlay" onClick={onClose}>
            <div className="login-modal-content" onClick={e => e.stopPropagation()}>
                <button className="login-modal-close" onClick={onClose}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                </button>

                <div className="login-modal-header">
                    <h2 className="login-modal-title">ログイン</h2>
                </div>

                {error && <div className="login-error">{error}</div>}

                <div className="login-form-container">
                    <div className="login-form-group">
                        <label className="login-label" htmlFor="email">メールアドレス</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            className="login-input"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="email@example.com"
                        />
                    </div>
                    <div className="login-form-group">
                        <label className="login-label" htmlFor="password">パスワード</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            className="login-input"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="パスワードを入力"
                        />
                    </div>

                    <button
                        type="button"
                        className="login-submit-btn"
                        onClick={handleSubmit}
                        disabled={isLoading}
                    >
                        {isLoading ? 'ログイン中...' : 'ログイン'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LoginModal;
