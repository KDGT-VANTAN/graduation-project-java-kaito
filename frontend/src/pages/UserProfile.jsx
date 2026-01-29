import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import SideMenu from '../components/SideMenu';
import PostCard from '../components/PostCard';
import { userService } from '../services/userService';
import { followService } from '../services/followService';
import { postService } from '../services/postService';
import { authService } from '../services/authService';
import './UserProfile.css';

const UserProfile = () => {
    const { userId } = useParams();
    const navigate = useNavigate();
    const isLoggedIn = authService.isAuthenticated();
    const currentUserId = localStorage.getItem('userId');

    const [user, setUser] = useState(null);
    const [posts, setPosts] = useState([]);
    const [isFollowing, setIsFollowing] = useState(false);
    const [stats, setStats] = useState({ followers: 0, following: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isMe, setIsMe] = useState(false);
    const [showFollowModal, setShowFollowModal] = useState(null); // 'followers' | 'following' | null
    const [followList, setFollowList] = useState([]);
    const [followLoading, setFollowLoading] = useState(false);

    useEffect(() => {
        loadData();
    }, [userId]);

    const handleOpenFollowModal = async (type) => {
        setShowFollowModal(type);
        setFollowLoading(true);
        try {
            const data = type === 'followers' 
                ? await followService.getFollowers(userId)
                : await followService.getFollowingList(userId);
            setFollowList(data);
        } catch (err) {
            console.error('Failed to fetch follow list:', err);
        } finally {
            setFollowLoading(false);
        }
    };

    const loadData = async () => {
        setLoading(true);
        setError(null);
        try {
            // 現在のユーザーIDを確認
            let currentId = localStorage.getItem('userId');
            
            // プロフィール情報を取得
            const [userData, followersCount, followingCount, postData] = await Promise.all([
                userService.getUserProfile(userId),
                followService.getFollowerCount(userId),
                followService.getFollowingCount(userId),
                postService.getUserPosts(userId)
            ]);

            // もし自分のデータを取ってきたなら、最新のIDを確定させる
            if (isLoggedIn && !currentId) {
                try {
                    const myProfile = await authService.getUserProfile();
                    currentId = String(myProfile.id);
                } catch (e) {
                    console.error('Failed to fetch my ID');
                }
            }

            const meFlag = currentId && userId && String(currentId) === String(userId);
            setIsMe(meFlag);

            setUser(userData);
            setStats({ followers: followersCount, following: followingCount });
            setPosts(postData.content || []);

            if (isLoggedIn && !meFlag) {
                const followingStatus = await followService.isFollowing(userId);
                setIsFollowing(followingStatus);
            }
        } catch (err) {
            console.error('Failed to load profile:', err);
            setError('ユーザー情報の取得に失敗しました');
        } finally {
            setLoading(false);
        }
    };

    const handleFollow = async () => {
        if (!isLoggedIn) {
            alert('フォローするにはログインが必要です');
            return;
        }

        try {
            if (isFollowing) {
                await followService.unfollowUser(userId);
                setIsFollowing(false);
                setStats(prev => ({ ...prev, followers: prev.followers - 1 }));
            } else {
                await followService.followUser(userId);
                setIsFollowing(true);
                setStats(prev => ({ ...prev, followers: prev.followers + 1 }));
            }
        } catch (err) {
            console.error('Follow error:', err);
            alert('エラーが発生しました');
        }
    };

    // 投稿を日付（投稿日）でグループ化する
    const groupedPosts = posts.reduce((groups, post) => {
        // 表示されている createdAt の日付部分をキーにする（日本時間での日付に合わせるため）
        const dateObj = new Date(post.createdAt || post.wearDate);
        const date = post.createdAt 
            ? dateObj.toLocaleDateString('sv').split(' ')[0] 
            : (post.wearDate || '不明な日付');
            
        if (!groups[date]) {
            groups[date] = [];
        }
        groups[date].push(post);
        return groups;
    }, {});

    // 日付の降順に並べ替えたリスト
    const sortedDates = Object.keys(groupedPosts).sort((a, b) => new Date(b) - new Date(a));

    const formatDateForDisplay = (dateString) => {
        if (dateString === '不明な日付') return dateString;
        const date = new Date(dateString);
        return `${date.getMonth() + 1}月${date.getDate()}日`;
    };

    if (loading) return (
        <div className="loading-container">
            <div className="spinner"></div>
            <p>プロフィールを読み込み中...</p>
        </div>
    );
    if (error) return <div className="error-container">{error}</div>;
    if (!user) return <div className="error-container">ユーザーが見つかりません</div>;

    return (
        <div className="profile-page">
            <Header />
            <SideMenu />
            <main className="profile-main">
                <div className="profile-card">
                    <div className="profile-header">
                        <div className="profile-avatar big">
                            {user.iconUrl ? (
                                <img src={user.iconUrl} alt={user.nickname} className="profile-avatar-img" />
                            ) : (
                                user.nickname?.charAt(0) || 'U'
                            )}
                        </div>
                        <div className="profile-info">
                            <h2 className="profile-nickname">{user.nickname}</h2>
                            <div className="profile-stats">
                                <div className="stat-item">
                                    <span className="stat-value">{posts.length}</span>
                                    <span className="stat-label">投稿</span>
                                </div>
                                <div className="stat-item clickable" onClick={() => handleOpenFollowModal('followers')}>
                                    <span className="stat-value">{stats.followers}</span>
                                    <span className="stat-label">フォロワー</span>
                                </div>
                                <div className="stat-item clickable" onClick={() => handleOpenFollowModal('following')}>
                                    <span className="stat-value">{stats.following}</span>
                                    <span className="stat-label">フォロー</span>
                                </div>
                            </div>
                            {isMe ? (
                                <button 
                                    className="btn-edit-profile"
                                    onClick={() => navigate('/account')}
                                >
                                    ⚙️ アカウント設定
                                </button>
                            ) : (
                                <button 
                                    className={`btn-follow ${isFollowing ? 'following' : ''}`}
                                    onClick={handleFollow}
                                >
                                    {isFollowing ? 'フォロー中' : 'フォローする'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="user-posts-section">
                    <h3>投稿一覧</h3>
                    {sortedDates.length > 0 ? (
                        <div className="posts-timeline">
                            {sortedDates.map(date => (
                                <div key={date} className="timeline-day-group">
                                    <div className="timeline-date-header">
                                        <span className="date-badge">{formatDateForDisplay(date)}</span>
                                    </div>
                                    <div className="posts-feed-grid">
                                        {groupedPosts[date].map(post => (
                                            <PostCard 
                                                key={post.id} 
                                                post={post} 
                                                currentUserId={currentUserId}
                                                onPostDeleted={(id) => setPosts(posts.filter(p => p.id !== id))}
                                            />
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="no-posts">
                            <p>まだ投稿がありません</p>
                        </div>
                    )}
                </div>
            </main>

            {/* フォロー/フォロワーモーダル */}
            {showFollowModal && (
                <div className="follow-modal-overlay" onClick={() => setShowFollowModal(null)}>
                    <div className="follow-modal-content" onClick={e => e.stopPropagation()}>
                        <div className="follow-modal-header">
                            <h3>{showFollowModal === 'followers' ? 'フォロワー' : 'フォロー中'}</h3>
                            <button className="close-btn" onClick={() => setShowFollowModal(null)}>&times;</button>
                        </div>
                        <div className="follow-modal-body">
                            {followLoading ? (
                                <div className="modal-loading">
                                    <div className="spinner"></div>
                                    <span>読み込み中...</span>
                                </div>
                            ) : followList.length > 0 ? (
                                <div className="follow-user-list">
                                    {followList.map(item => (
                                        <div key={item.id} className="follow-user-item" onClick={() => {
                                            setShowFollowModal(null);
                                            navigate(`/user/${item.id}`);
                                        }}>
                                            <div className="user-avatar-small">{item.nickname?.charAt(0) || 'U'}</div>
                                            <span className="user-nickname-small">{item.nickname}</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="no-data">まだ誰もいません</div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserProfile;
