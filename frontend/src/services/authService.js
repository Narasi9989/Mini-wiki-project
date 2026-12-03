import apiClient from '../api/axiosClient';
import { ENDPOINTS } from '../api/endpoints';

export const authService = {
  async login(email, password) {
    const { data } = await apiClient.post(ENDPOINTS.auth.login, { email, password });
    return data;
  },
  async register(payload) {
    const { data } = await apiClient.post(ENDPOINTS.auth.register, payload);
    return data;
  },
  async me() {
    const { data } = await apiClient.get(ENDPOINTS.auth.me);
    return data;
  },
};
