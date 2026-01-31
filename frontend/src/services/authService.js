// 認証サービス
import { supabase } from '../utils/supabase';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL 
    ? `${import.meta.env.VITE_API_BASE_URL}/api/user` 
    : 'http://localhost:8080/api/user';

export const authService = {
    // 新規登録
    async register(nickname, email, password) {
        // 1. Supabase Authでユーザー作成
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    nickname: nickname
                }
            }
        });

        if (authError) {
            throw new Error(authError.message);
        }

        // 2. バックエンドのDBに同期
        // Supabaseは成功しているので、バックエンドの同期は失敗しても続行するがログは出す
        try {
            const response = await fetch(`${API_BASE_URL}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    nickname, 
                    email, 
                    password // バックエンド側でもパスワード認証ができるように保存
                }),
            });
            
            if (!response.ok) {
                const errorText = await response.text();
                console.warn('Backend sync failed:', errorText);
            }
        } catch (err) {
            console.error('Backend sync connection error:', err);
        }

        return authData;
    },

    // ログイン
    async login(email, password) {
        // 1. Supabase Authでログイン
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (authError) {
            throw new Error(authError.message);
        }

        // 2. セッションがない場合はメール確認待ち
        if (!authData.session) {
            return { email_verification_required: true };
        }

        // 3. バックエンドからユーザー情報を取得
        // 既存のログインエンドポイントを使用して、ローカルのJWTも取得する
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(errorData || 'ログインに失敗しました');
        }

        const data = await response.json();

        // トークンをlocalStorageに保存
        if (data.token) {
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('userEmail', data.email);
            localStorage.setItem('userNickname', data.nickname);
            if (data.id) {
                localStorage.setItem('userId', data.id);
            }
            if (data.iconUrl) {
                localStorage.setItem('userIcon', data.iconUrl);
            }
        }

        return data;
    },

    // 現在のユーザーを取得（セッション復元用）
    async getCurrentUser() {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            this.logout();
            return null;
        }

        // localStorageにデータがあればそれを返す
        const userId = localStorage.getItem('userId');
        if (userId) {
            return {
                id: parseInt(userId),
                email: localStorage.getItem('userEmail'),
                nickname: localStorage.getItem('userNickname'),
                iconUrl: localStorage.getItem('userIcon'),
                token: localStorage.getItem('authToken')
            };
        }

        // なければバックエンドから取得
        try {
            const email = session.user.email;
            const token = localStorage.getItem('authToken');
            const headers = {};
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
            
            const response = await fetch(`${API_BASE_URL}/sync?email=${encodeURIComponent(email)}`, {
                headers: headers
            });
            if (!response.ok) return null;

            const data = await response.json();
            // 同期のために一応ログインしなおすか、/syncがトークン返せればいいが、
            // 面倒なのでとりあえずgetUserInfo的に使う
            return data;
        } catch (e) {
            return null;
        }
    },

    // ログアウト
    async logout() {
        try {
            await supabase.auth.signOut();
        } catch (err) {
            console.error('Supabase signOut error:', err);
        } finally {
            localStorage.removeItem('authToken');
            localStorage.removeItem('userEmail');
            localStorage.removeItem('userNickname');
            localStorage.removeItem('userId');
            localStorage.removeItem('userIcon');
            // 必要に応じて他の情報もクリア
        }
    },

    // トークンを取得
    getToken() {
        return localStorage.getItem('authToken');
    },

    // ログイン状態を確認
    isAuthenticated() {
        return !!this.getToken();
    },

    // ユーザー情報を取得
    getUserInfo() {
        return {
            id: localStorage.getItem('userId'),
            email: localStorage.getItem('userEmail'),
            nickname: localStorage.getItem('userNickname'),
        };
    },

    // サーバーから現在のユーザー情報を取得
    async getUserProfile() {
        const token = this.getToken();
        if (!token) {
            throw new Error('認証が必要です');
        }

        const response = await fetch(`${API_BASE_URL}/me`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(errorData || 'ユーザー情報の取得に失敗しました');
        }

        const data = await response.json();

        // localStorageの情報を同期
        if (data.id) localStorage.setItem('userId', data.id);
        if (data.nickname) localStorage.setItem('userNickname', data.nickname);
        if (data.email) localStorage.setItem('userEmail', data.email);
        if (data.iconUrl) localStorage.setItem('userIcon', data.iconUrl);

        return data;
    },

    // ユーザー情報を更新
    async updateUserProfile(profileData) {
        const token = this.getToken();
        if (!token) {
            throw new Error('認証が必要です');
        }

        const response = await fetch(`${API_BASE_URL}/me`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(profileData),
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(errorData || 'ユーザー情報の更新に失敗しました');
        }

        const data = await response.json();

        // localStorageのニックネームも更新
        if (data.nickname) {
            localStorage.setItem('userNickname', data.nickname);
        }
        if (data.iconUrl) {
            localStorage.setItem('userIcon', data.iconUrl);
        }

        return data;
    },

    // アイコンを更新
    async updateUserIcon(file) {
        const token = this.getToken();
        if (!token) {
            throw new Error('認証が必要です');
        }

        const formData = new FormData();
        formData.append('image', file);

        const response = await fetch(`${API_BASE_URL}/me/icon`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                // FormDataを使用する場合、Content-Typeヘッダーはブラウザが自動的に境界(boundary)を設定するため、手動で設定してはいけません
            },
            body: formData,
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(errorData || 'アイコンの更新に失敗しました');
        }

        const data = await response.json();
        if (data.iconUrl) {
            localStorage.setItem('userIcon', data.iconUrl);
        }

        return data;
    },
};
