import axios from 'axios';
import { authService } from './authService';

const API_URL = 'http://localhost:8080/api/user/locations';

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

    addLocation: async (name) => {
        const response = await axios.post(API_URL, { name }, getAuthHeaders());
        return response.data;
    },

    deleteLocation: async (id) => {
        await axios.delete(`${API_URL}/${id}`, getAuthHeaders());
    }
};
