import axios, { AxiosError } from "axios";
import { API_BASE_URL, APIURLS } from "./apiConstant";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // send httpOnly access/refresh cookies
  headers: { "Content-Type": "application/json" },
});

// Single-flight refresh so parallel 401s don't trigger multiple refresh calls
let refreshPromise: Promise<void> | null = null;

apiClient.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as (typeof error.config & { _retry?: boolean });

    if (error.response?.status === 401 && original && !original._retry) {
      original._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = apiClient
            .post(APIURLS.auth.refresh)
            .then(() => undefined)
            .finally(() => {
              refreshPromise = null;
            });
        }
        await refreshPromise;
        return apiClient(original);
      } catch (refreshError) {
        // refresh failed — let the caller / route guard handle redirect to /login
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
