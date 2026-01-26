import { authService } from './authService';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL 
  ? `${import.meta.env.VITE_API_BASE_URL}/api/weather` 
  : 'http://localhost:8080/api/weather';

export const weatherService = {
    async getWeather(lat, lon) {
        const token = authService.getToken();
        if (!token) {
            throw new Error('認証が必要です');
        }

        const response = await fetch(`${API_BASE_URL}?lat=${lat}&lon=${lon}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(errorData || '天気情報の取得に失敗しました');
        }

        return await response.json();
    }
};
