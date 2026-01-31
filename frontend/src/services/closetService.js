import api from '../utils/api';

const closetService = {
  // 服を登録
  addItem: async (itemData) => {
    const response = await api.post('/closet', itemData);
    return response.data;
  },

  // 画像付きで登録
  uploadItem: async (formData) => {
    const response = await api.post('/closet/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  // クローゼット一覧を取得
  getItems: async () => {
    const response = await api.get('/closet');
    return response.data;
  },

  // 服を削除
  deleteItem: async (itemId) => {
    await api.delete(`/closet/${itemId}`);
  }
};

export default closetService;
