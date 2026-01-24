import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import SideMenu from '../components/SideMenu';
import closetService from '../services/closetService';
import './Closet.css';

const CLOTHING_TYPES = [
  // トップス
  'Tシャツ', 'ロンT', 'シャツ/ブラウス', 'ポロシャツ', 'ニット/セーター', 'スウェット/パーカー', 'タンクトップ/ノースリーブ', 'インナー/ヒートテック',
  // アウター
  'コート', 'ダウンジャケット', 'ジャケット', 'ブルゾン', 'カーディガン', 'マウンテンパーカー', 'ベスト',
  // ボトムス
  'デニム/ジーンズ', 'スラックス', 'チノパン/ワークパンツ', 'ショートパンツ', 'ロングスカート', 'ミニスカート',
  // その他
  'ワンピース', 'セットアップ/ジャージ', 'マフラー/手袋', '帽子/サングラス', 'その他'
];

const CLOTHING_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free'];

function Closet() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({
    type: 'Tシャツ',
    size: 'M',
    imageUrl: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const data = await closetService.getItems();
      setItems(data);
    } catch (err) {
      console.error('Failed to fetch items:', err);
      setError('クローゼットの取得に失敗しました。');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewItem(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedFile) {
        const formData = new FormData();
        formData.append('type', newItem.type);
        formData.append('size', newItem.size);
        formData.append('image', selectedFile);
        await closetService.uploadItem(formData);
      } else {
        await closetService.addItem(newItem);
      }
      
      setNewItem({ type: 'Tシャツ', size: 'M', imageUrl: '' });
      setSelectedFile(null);
      setShowAddForm(false);
      fetchItems();
    } catch (err) {
      console.error('Failed to add item:', err);
      alert('登録に失敗しました。');
    }
  };

  const handleDelete = async (itemId) => {
    if (!window.confirm('このアイテムを削除しますか？')) return;
    try {
      await closetService.deleteItem(itemId);
      fetchItems();
    } catch (err) {
      console.error('Failed to delete item:', err);
      alert('削除に失敗しました。');
    }
  };

  return (
    <div className="closet-page">
      <Header />
      <SideMenu />
      
      <main className="closet-main">
        <div className="closet-container">
          <div className="closet-header">
            <h1>My Closet</h1>
            <p>自分の持っている服を登録して管理しましょう</p>
            <button 
              className="add-item-toggle-btn"
              onClick={() => setShowAddForm(!showAddForm)}
            >
              {showAddForm ? '閉じる' : '新しい服を登録する'}
            </button>
          </div>

          {showAddForm && (
            <div className="add-item-form-card">
              <h2>新規登録</h2>
              <form onSubmit={handleAddSubmit}>
                <div className="form-group">
                  <label>種類</label>
                  <select 
                    name="type" 
                    value={newItem.type} 
                    onChange={handleInputChange}
                    required
                  >
                    {CLOTHING_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>サイズ</label>
                  <select 
                    name="size" 
                    value={newItem.size} 
                    onChange={handleInputChange}
                    required
                  >
                    {CLOTHING_SIZES.map(size => (
                      <option key={size} value={size}>{size}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>画像を選択 (PC・スマホから)</label>
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                  <small className="form-help">または画像URLを入力:</small>
                  <input 
                    type="url" 
                    name="imageUrl" 
                    placeholder="https://example.com/image.jpg"
                    value={newItem.imageUrl} 
                    onChange={handleInputChange}
                    disabled={!!selectedFile}
                  />
                </div>

                <button type="submit" className="submit-btn">登録する</button>
              </form>
            </div>
          )}

          {loading ? (
            <div className="loading">読み込み中...</div>
          ) : error ? (
            <div className="error">{error}</div>
          ) : items.length === 0 ? (
            <div className="no-items">
              <p>まだ登録されている服がありません。</p>
            </div>
          ) : (
            <div className="closet-grid">
              {items.map(item => (
                <div key={item.id} className="closet-item-card">
                  <div className="item-image-wrapper">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.type} />
                    ) : (
                      <div className="item-no-image">
                        <span>No Image</span>
                      </div>
                    )}
                    <button 
                      className="delete-item-btn" 
                      onClick={() => handleDelete(item.id)}
                      title="削除"
                    >
                      &times;
                    </button>
                  </div>
                  <div className="item-info">
                    <div className="item-main-info">
                      <span className="item-type">{item.type}</span>
                      <span className="item-size">Size: {item.size}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Closet;
