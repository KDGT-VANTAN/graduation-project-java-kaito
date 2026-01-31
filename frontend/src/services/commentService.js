// コメント関連サービス

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL 
  ? `${import.meta.env.VITE_API_BASE_URL}/api` 
  : 'http://localhost:8080/api';

const getAuthToken = () => localStorage.getItem('authToken');

export const commentService = {
    // コメントを作成
    async createComment(postId, content) {
        const response = await fetch(`${API_BASE_URL}/comments?postId=${postId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getAuthToken()}`,
            },
            body: JSON.stringify({ content }),
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(errorData || 'コメント作成に失敗しました');
        }

        return await response.json();
    },

    // コメントを削除
    async deleteComment(commentId) {
        const response = await fetch(`${API_BASE_URL}/comments/${commentId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
            },
        });

        if (!response.ok) {
            throw new Error('コメント削除に失敗しました');
        }
    },

    // 投稿のコメント一覧を取得
    async getCommentsByPost(postId, page = 0, size = 20) {
        const response = await fetch(
            `${API_BASE_URL}/comments?postId=${postId}&page=${page}&size=${size}`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );

        if (!response.ok) {
            throw new Error('コメント取得に失敗しました');
        }

        return await response.json();
    },
};
