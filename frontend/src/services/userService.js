// ユーザー関連サービス

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL 
  ? `${import.meta.env.VITE_API_BASE_URL}/api/user` 
  : 'http://localhost:8080/api/user';

const getAuthToken = () => localStorage.getItem('authToken');

export const userService = {
    // 他ユーザーのプロフィールを取得
    async getUserProfile(userId) {
        const headers = {
            'Content-Type': 'application/json',
        };
        const token = getAuthToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_BASE_URL}/${userId}`, {
            method: 'GET',
            headers: headers,
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(errorData || 'ユーザー情報の取得に失敗しました');
        }

        return await response.json();
    }
};
