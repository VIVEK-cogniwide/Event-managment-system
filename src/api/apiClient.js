import axios from "axios";
import apiBaseUrl from "./apiBaseUrl";
import {
  AUTH_CHANGED_EVENT,
  ACCESS_TOKEN_KEY,
  AUTH_USER_KEY,
  clearAuthSession,
  getAccessToken,
} from "./authStorage";

const apiClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
});

let refreshRequest;

export const refreshAuthSession = () => {
  if (!refreshRequest) {
    const apiUrl = `${apiBaseUrl.replace(/\/$/, "")}/auth/refresh`;
    refreshRequest = axios
      .post(apiUrl, null, { withCredentials: true })
      .then(({ data }) => {
        sessionStorage.setItem(ACCESS_TOKEN_KEY, data.accessToken);
        sessionStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.user));
        window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
        return data;
      })
      .finally(() => {
        refreshRequest = null;
      });
  }
  return refreshRequest;
};

apiClient.interceptors.request.use((config) => {
  const accessToken = getAccessToken();
  if (accessToken) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    const isAuthRequest = request?.url?.includes("/auth/");
    if (error.response?.status !== 401 || !request || request._authRetry || isAuthRequest) {
      return Promise.reject(error);
    }

    request._authRetry = true;
    try {
      const session = await refreshAuthSession();
      request.headers = request.headers || {};
      request.headers.Authorization = `Bearer ${session.accessToken}`;
      return apiClient(request);
    } catch (refreshError) {
      if (refreshError.response?.status === 401) {
        clearAuthSession();
      }
      return Promise.reject(error);
    }
  }
);

export default apiClient;
