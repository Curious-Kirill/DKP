import axios from 'axios';
import { API_URL } from '../config/hosts';

declare global {
  var authToken: string | null;
}

const globalObj = globalThis as typeof globalThis & { authToken: string | null };

const httpClient = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

httpClient.interceptors.request.use(
  (config) => {
    if (globalObj.authToken) {
      config.headers.Authorization = `Bearer ${globalObj.authToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default httpClient;
