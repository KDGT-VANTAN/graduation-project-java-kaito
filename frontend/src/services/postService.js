// 投稿関連サービス

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL 
  ? `${import.meta.env.VITE_API_BASE_URL}/api` 
  : 'http://localhost:8080/api';

const getAuthToken = () => localStorage.getItem('authToken');

export const postService = {
    // 新しい投稿を作成
    async createPost(postData, imageFile) {
        const token = getAuthToken();
        const formData = new FormData();
        
        // データをFormDataに追加
        formData.append('wearDate', postData.wearDate);
        if (postData.imageUrl) formData.append('imageUrl', postData.imageUrl);
        if (postData.latitude) formData.append('latitude', postData.latitude);
        if (postData.longitude) formData.append('longitude', postData.longitude);
        if (postData.locationName) formData.append('locationName', postData.locationName);
        if (postData.description) formData.append('description', postData.description);
        if (postData.category) formData.append('category', postData.category);
        
        if (imageFile) {
            formData.append('image', imageFile);
        }
        
        try {
            const response = await fetch(`${API_BASE_URL}/posts`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    // FormDataの場合は Content-Type を指定してはいけない（境界線が自動設定されるため）
                },
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.text();
                throw new Error(errorData || '投稿の作成に失敗しました');
            }

            return await response.json();
        } catch (error) {
            console.error('❌ createPost エラー:', error);
            throw error;
        }
    },

    // 投稿詳細を取得
    async getPost(postId) {
        const response = await fetch(`${API_BASE_URL}/posts/${postId}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
            },
        });

        if (!response.ok) {
            throw new Error('投稿の取得に失敗しました');
        }

        return await response.json();
    },

    // 投稿を削除
    async deletePost(postId) {
        const token = getAuthToken();
        console.log(`🗑️ DELETE /api/posts/${postId}`);
        console.log('認証トークン:', token ? token.substring(0, 20) + '...' : '無し');
        
        try {
            const response = await fetch(`${API_BASE_URL}/posts/${postId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            console.log('削除レスポンスステータス:', response.status);

            if (!response.ok) {
                const errorData = await response.text();
                console.error('❌ 削除エラーレスポンス:', response.status, errorData);
                throw new Error(`HTTP ${response.status}: ${errorData || '投稿の削除に失敗しました'}`);
            }
            
            console.log('✅ 削除成功');
        } catch (error) {
            console.error('❌ deletePost エラー:', error);
            throw error;
        }
    },

    // フィード取得（新着順）
    async getFeedNewest(page = 0, size = 10) {
        const response = await fetch(
            `${API_BASE_URL}/posts/feed/newest?page=${page}&size=${size}&sort=createdAt,desc`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error('フィード取得に失敗しました');
        }

        return await response.json();
    },

    // フィード取得（人気順）
    async getFeedPopular(page = 0, size = 10) {
        const response = await fetch(
            `${API_BASE_URL}/posts/feed/popular?page=${page}&size=${size}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error('フィード取得に失敗しました');
        }

        return await response.json();
    },

    // フォロー中のユーザーの投稿を取得
    async getFollowingUsersFeed(page = 0, size = 10) {
        const response = await fetch(
            `${API_BASE_URL}/posts/feed/following?page=${page}&size=${size}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error('フォローフィード取得に失敗しました');
        }

        return await response.json();
    },

    // キーワード検索
    async searchPosts(keyword, page = 0, size = 10) {
        const response = await fetch(
            `${API_BASE_URL}/posts/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error('キーワード検索に失敗しました');
        }

        return await response.json();
    },

    // ユーザーの投稿一覧
    async getUserPosts(userId, page = 0, size = 10) {
        const response = await fetch(
            `${API_BASE_URL}/posts/users/${userId}?page=${page}&size=${size}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error('ユーザー投稿取得に失敗しました');
        }

        return await response.json();
    },

    // フィルター付きフィード取得
    async getFilteredFeed(filters, page = 0, size = 10) {
        const params = new URLSearchParams();
        if (filters.locationName) params.append('locationName', filters.locationName);
        if (filters.weatherCondition) params.append('weatherCondition', filters.weatherCondition);
        if (filters.category) params.append('category', filters.category);
        params.append('page', page);
        params.append('size', size);

        const response = await fetch(
            `${API_BASE_URL}/posts/feed/filtered?${params.toString()}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error('フィルター検索に失敗しました');
        }

        return await response.json();
    },

    // 地域フィルター
    async getByLocation(locationName, page = 0, size = 10) {
        const response = await fetch(
            `${API_BASE_URL}/posts/location/${locationName}?page=${page}&size=${size}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error('地域検索に失敗しました');
        }

        return await response.json();
    },

    // 天気フィルター
    async getByWeather(weatherCondition, page = 0, size = 10) {
        const response = await fetch(
            `${API_BASE_URL}/posts/weather/${weatherCondition}?page=${page}&size=${size}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error('天気検索に失敗しました');
        }

        return await response.json();
    },

    // 気温範囲での検索（類似天気）
    async getByTemperatureRange(minTemp, maxTemp, page = 0, size = 10) {
        const response = await fetch(
            `${API_BASE_URL}/posts/temperature-range?minTemp=${minTemp}&maxTemp=${maxTemp}&page=${page}&size=${size}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error('気温範囲検索に失敗しました');
        }

        return await response.json();
    },

    // カテゴリフィルター
    async getByCategory(category, page = 0, size = 10) {
        const response = await fetch(
            `${API_BASE_URL}/posts/category/${category}?page=${page}&size=${size}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error('カテゴリ検索に失敗しました');
        }

        return await response.json();
    },

    // 今日の投稿状況をチェック
    async checkPostStatus() {
        const token = getAuthToken();
        if (!token) return false;
        
        try {
            const response = await fetch(`${API_BASE_URL}/posts/check-status`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            if (!response.ok) return false;
            return await response.json();
        } catch (error) {
            console.error('Check post status error:', error);
            return false;
        }
    }
};
