import axios from 'axios';
import { authService } from './authService';

const API_URL = import.meta.env.VITE_API_BASE_URL
    ? `${import.meta.env.VITE_API_BASE_URL}/api/user/locations`
    : 'http://localhost:8080/api/user/locations';

const getAuthHeaders = () => {
    const token = authService.getToken();
    return {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    };
};

export const locationService = {
    getLocations: async () => {
        const response = await axios.get(API_URL, getAuthHeaders());
        return response.data;
    },

    addLocation: async (name, isPrimary = false) => {
        const response = await axios.post(API_URL, { name, isPrimary }, getAuthHeaders());
        return response.data;
    },

    // 緯度経度で直接地点を登録（マップから選択した場合）
    addLocationByCoordinates: async (lat, lon, name, isPrimary = false) => {
        const requestData = {
            name: name,
            latitude: lat,
            longitude: lon,
            isPrimary
        };

        const response = await axios.post(API_URL, requestData, getAuthHeaders());
        return response.data;
    },

    deleteLocation: async (id) => {
        await axios.delete(`${API_URL}/${id}`, getAuthHeaders());
    },

    searchCandidates: async (query) => {
        try {
            const response = await axios.get(`${API_URL}/search`, {
                params: { query },
                ...getAuthHeaders()
            });
            return response.data || [];
        } catch (err) {
            console.error('Search failed:', err);
            return [];
        }
    },

    reverseGeocode: async (lat, lon) => {
        try {
            const response = await axios.get(`${API_URL}/reverse`, {
                params: { lat, lon },
                ...getAuthHeaders()
            });
            return response.data;
        } catch (err) {
            console.error('Reverse geocode failed:', err);
            return null;
        }
    }
};
