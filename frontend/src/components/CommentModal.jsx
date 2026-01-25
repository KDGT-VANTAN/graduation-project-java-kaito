import React, { useState, useEffect } from 'react';
import './CommentModal.css';
import { commentService } from '../services/commentService';

const CommentModal = ({ isOpen, onClose, post, formatDate }) => {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen && post?.id) {
            loadComments();
        }
    }, [isOpen, post?.id]);

    const loadComments = async () => {
        setLoading(true);
        try {
            const data = await commentService.getCommentsByPost(post.id);
            setComments(data.content || []);
        } catch (error) {
            console.error('コメント取得エラー:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        setSubmitting(true);
        try {
            const comment = await commentService.createComment(post.id, newComment);
            setComments([comment, ...comments]);
            setNewComment('');
        } catch (error) {
            console.error('コメント作成エラー:', error);
            alert('コメントの投稿に失敗しました');
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="comment-modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="comment-modal-header">
                    <h3>コメント ({comments.length})</h3>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>

                <div className="comment-modal-body">
                    <div className="comments-list">
                        {loading ? (
                            <div className="comment-modal-loading">
                                <div className="spinner"></div>
                                <p>読み込み中...</p>
                            </div>
                        ) : comments.length === 0 ? (
                            <p className="no-comments">コメントはまだありません</p>
                        ) : (
                            comments.map((comment) => (
                                <div key={comment.id} className="comment-item">
                                    <div className="comment-avatar">
                                        {comment.userIconUrl ? (
                                            <img src={comment.userIconUrl} alt={comment.nickname} />
                                        ) : (
                                            comment.nickname?.charAt(0) || 'U'
                                        )}
                                    </div>
                                    <div className="comment-content-wrapper">
                                        <div className="comment-user-info">
                                            <span className="comment-nickname">{comment.nickname}</span>
                                            <span className="comment-date">{formatDate(comment.createdAt)}</span>
                                        </div>
                                        <p className="comment-text">{comment.content}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="comment-modal-footer">
                    <form onSubmit={handleAddComment} className="comment-form">
                        <input
                            type="text"
                            placeholder="コメントを追加..."
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            disabled={submitting}
                        />
                        <button type="submit" disabled={submitting || !newComment.trim()}>
                            {submitting ? '...' : '送信'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CommentModal;
