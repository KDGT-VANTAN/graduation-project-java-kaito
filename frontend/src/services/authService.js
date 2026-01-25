// 認証サービス

const API_BASE_URL = 'http://localhost:8080/api/user';

export const authService = {
    // ログイン
    async login(email, password) {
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
            console.log('ログイン成功:', { token: data.token, email: data.email, id: data.id });
        }

        return data;
    },

    // ログアウト
    logout() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userNickname');
        localStorage.removeItem('userId');
        localStorage.removeItem('userIcon');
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
