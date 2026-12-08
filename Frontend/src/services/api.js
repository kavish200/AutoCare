import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
    withCredentials: true,
    headers: {
        "Content-Type": "application/json"
    }
});

// Separate instance to prevent refresh interceptor loops
const refreshApi = axios.create({
    baseURL: api.defaults.baseURL,
    withCredentials: true
});

// Shared refresh promise
let refreshPromise = null;

// Request interceptor
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("accessToken");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (!originalRequest) {
            return Promise.reject(error);
        }

        const excludedRoutes = [
            "/auth/login",
            "/auth/register",
            "/auth/verifyEmail",
            "/auth/resendOTP",
            "/auth/refreshToken",
            "/auth/logout"
        ];

        const isExcludedRoute = excludedRoutes.some(
            (route) => originalRequest.url?.split("?")[0] === route
        );

        if (
            error.response?.status !== 401 ||
            originalRequest._retry ||
            isExcludedRoute
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            const currentToken = localStorage.getItem("accessToken");

            // Another request may have already refreshed the token
            if (
                currentToken &&
                originalRequest.headers.Authorization !== `Bearer ${currentToken}`
            ) {
                originalRequest.headers.Authorization =
                    `Bearer ${currentToken}`;

                return api(originalRequest);
            }

            // Only one refresh request at a time
            if (!refreshPromise) {
                refreshPromise = refreshApi
                    .get("/auth/refreshToken")
                    .then((response) => {
                        const newAccessToken = response.data.accessToken;

                        if (!newAccessToken) {
                            throw new Error("Access token missing.");
                        }

                        localStorage.setItem(
                            "accessToken",
                            newAccessToken
                        );

                        return newAccessToken;
                    })
                    .finally(() => {
                        refreshPromise = null;
                    });
            }

            const newAccessToken = await refreshPromise;

            originalRequest.headers.Authorization =
                `Bearer ${newAccessToken}`;

            return api(originalRequest);

        } catch (refreshError) {

            if ([401, 403].includes(refreshError.response?.status)) {
                localStorage.removeItem("accessToken");

                if (window.location.pathname !== "/login") {
                    window.location.replace("/login");
                }
            }

            return Promise.reject(refreshError);
        }
    }
);

export default api;