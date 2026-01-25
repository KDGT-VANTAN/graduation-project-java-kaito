import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './PostCard.css';
import { likeService } from '../services/likeService';
import { postService } from '../services/postService';
import CommentModal from './CommentModal';

const PostCard = ({ post, currentUserId, onPostDeleted, onLikeChange }) => {
    const [isLiked, setIsLiked] = useState(post.isLiked);
    const [likeCount, setLikeCount] = useState(post.likeCount);
    const [showCommentModal, setShowCommentModal] = useState(false);

    const handleLike = async () => {
        try {
            if (isLiked) {
                await likeService.removeLike(post.id);
                setIsLiked(false);
                setLikeCount(likeCount - 1);
            } else {
                await likeService.addLike(post.id);
                setIsLiked(true);
                setLikeCount(likeCount + 1);
            }
            onLikeChange?.(post.id);
        } catch (error) {
            console.error('いいね処理エラー:', error);
            alert(error.message);
        }
    };

    const handleDeletePost = async () => {
        if (!window.confirm('この投稿を削除してもよろしいですか？')) return;

        try {
            console.log(`投稿 ${post.id} を削除します...`);
            // サーバーに削除リクエストを送信
            await postService.deletePost(post.id);
            console.log('✅ 投稿削除成功');
            // フロントエンドから削除（UIから即座に消す）
            onPostDeleted?.(post.id);
        } catch (error) {
            console.error('❌ 削除エラー:', error);
            alert(`削除に失敗しました: ${error.message}`);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('ja-JP', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div className="post-card">
            {/* ヘッダー */}
            <div className="post-header">
                <Link to={`/user/${post.userId}`} className="user-info-link">
                    <div className="user-info">
                        <div className="user-avatar">
                            {post.userIconUrl ? (
                                <img src={post.userIconUrl} alt={post.nickname} className="user-avatar-img" />
                            ) : (
                                post.nickname?.charAt(0) || 'U'
                            )}
                        </div>
                        <div>
                            <h4 className="user-nickname">{post.nickname}</h4>
                            <p className="post-date">{formatDate(post.createdAt)}</p>
                        </div>
                    </div>
                </Link>
                {post.isPostedByCurrentUser && (
                    <button className="delete-btn" onClick={handleDeletePost} title="削除">
                        ⋯
                    </button>
                )}
            </div>

            {/* 画像 */}
            <div className="post-image">
                <img src={post.imageUrl} alt="コーデ" />
            </div>

            {/* 天気・位置情報 */}
            <div className="post-metadata">
                {post.locationName && <span className="badge location">📍 {post.locationName}</span>}
                {post.weatherCondition && <span className="badge weather">🌤 {post.weatherCondition}</span>}
                {post.temperature !== null && <span className="badge temp">🌡 {post.temperature}°C</span>}
                {post.category && <span className="badge category">🏷 {post.category}</span>}
            </div>

            {/* 説明 */}
            {post.description && <p className="post-description">{post.description}</p>}

            {/* アクション */}
            <div className="post-actions">
                <button
                    className={`action-btn like-btn ${isLiked ? 'liked' : ''}`}
                    onClick={handleLike}
                    title="いいね"
                >
                    {isLiked ? '❤️' : '🤍'} {likeCount}
                </button>
                <button
                    className="action-btn"
                    onClick={() => setShowCommentModal(true)}
                    title="コメント"
                >
                    💬 {post.commentCount}
                </button>
            </div>

            {/* コメントモーダル */}
            <CommentModal 
                isOpen={showCommentModal}
                onClose={() => setShowCommentModal(false)}
                post={post}
                formatDate={formatDate}
            />
        </div>
    );
};

export default PostCard;
