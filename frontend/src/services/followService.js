// フォロー関連サービス

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL 
  ? `${import.meta.env.VITE_API_BASE_URL}/api` 
  : 'http://localhost:8080/api';

const getAuthToken = () => localStorage.getItem('authToken');

export const followService = {
    // ユーザーをフォロー
    async followUser(followingUserId) {
        const response = await fetch(`${API_BASE_URL}/follows`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getAuthToken()}`,
            },
            body: JSON.stringify({ followingUserId }),
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(errorData || 'フォロー追加に失敗しました');
        }
    },

    // ユーザーをアンフォロー
    async unfollowUser(followingUserId) {
        const response = await fetch(`${API_BASE_URL}/follows?followingUserId=${followingUserId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
            },
        });

        if (!response.ok) {
            throw new Error('フォロー削除に失敗しました');
        }
    },

    // フォロー関係をチェック
    async isFollowing(followingUserId) {
        const response = await fetch(
            `${API_BASE_URL}/follows/check?followingUserId=${followingUserId}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error('フォロー状態確認に失敗しました');
        }

        return await response.json();
    },

    // フォロワー数を取得
    async getFollowerCount(userId) {
        const response = await fetch(
            `${API_BASE_URL}/follows/followers/count?userId=${userId}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error('フォロワー数取得に失敗しました');
        }

        return await response.json();
    },

    // フォロー数を取得
    async getFollowingCount(userId) {
        const response = await fetch(
            `${API_BASE_URL}/follows/following/count?userId=${userId}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error('フォロー数取得に失敗しました');
        }

        return await response.json();
    },

    // フォロワー一覧を取得
    async getFollowers(userId) {
        const response = await fetch(
            `${API_BASE_URL}/follows/followers?userId=${userId}`,
            {
                method: 'GET',
                // 一覧取得も公開情報としてトークンなしでも可能にする（一応送る）
                headers: getAuthToken() ? { 'Authorization': `Bearer ${getAuthToken()}` } : {},
            }
        );

        if (!response.ok) {
            throw new Error('フォロワー一覧の取得に失敗しました');
        }

        return await response.json();
    },

    // フォロー中一覧を取得
    async getFollowingList(userId) {
        const response = await fetch(
            `${API_BASE_URL}/follows/following?userId=${userId}`,
            {
                method: 'GET',
                headers: getAuthToken() ? { 'Authorization': `Bearer ${getAuthToken()}` } : {},
            }
        );

        if (!response.ok) {
            throw new Error('フォロー一覧の取得に失敗しました');
        }

        return await response.json();
    },
};
