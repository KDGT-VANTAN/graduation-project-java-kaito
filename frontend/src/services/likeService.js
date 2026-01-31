// いいね関連サービス

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL 
  ? `${import.meta.env.VITE_API_BASE_URL}/api` 
  : 'http://localhost:8080/api';

const getAuthToken = () => localStorage.getItem('authToken');

export const likeService = {
    // いいねを追加
    async addLike(postId) {
        const response = await fetch(`${API_BASE_URL}/likes?postId=${postId}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
            },
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(errorData || 'いいね追加に失敗しました');
        }
    },

    // いいねを削除
    async removeLike(postId) {
        const response = await fetch(`${API_BASE_URL}/likes?postId=${postId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
            },
        });

        if (!response.ok) {
            throw new Error('いいね削除に失敗しました');
        }
    },

    // いいねしているかチェック
    async isLiked(postId) {
        const response = await fetch(
            `${API_BASE_URL}/likes/check?postId=${postId}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error('いいね状態確認に失敗しました');
        }

        return await response.json();
    },

    // いいね数を取得
    async getLikeCount(postId) {
        const response = await fetch(
            `${API_BASE_URL}/likes/count?postId=${postId}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error('いいね数取得に失敗しました');
        }

        return await response.json();
    },
};
