const API_URL = process.env.REACT_APP_API_URL;

// Callback registered by UserContext so an expired/revoked session logs out cleanly
let unauthorizedHandler = null;
// Single shared refresh promise prevents concurrent 401 requests from rotating tokens twice
let refreshPromise = null;

export const setUnauthorizedHandler = (handler) => {
    unauthorizedHandler = handler;
};

// Request a fresh 15-minute accessToken cookie using the 7-day refreshToken cookie
const refreshAccessToken = async () => {
    if (!refreshPromise) {
        refreshPromise = fetch(`${API_URL}/api/auth/refresh`, {
            method: "POST",
            credentials: "include"
        })
            .then((res) => res.ok)
            .catch(() => false)
            .finally(() => {
                refreshPromise = null;
            });
    }
    return refreshPromise;
};

// Auth routes that should NOT trigger an automatic refresh retry on 401
const NO_REFRESH_ENDPOINTS = [
    "/api/auth/customer",
    "/api/auth/seller",
    "/api/auth/refresh",
    "/api/auth/logout"
];

/**
 * Shared fetch wrapper for all authenticated API calls.
 * 1. Sends HttpOnly cookies automatically via credentials: "include".
 * 2. If the server returns 401 (15m access token expired), silently refreshes once and retries.
 * 3. If refresh also fails (session revoked or 7d expired), clears client auth state.
 */
export const apiFetch = async (endpoint, options = {}) => {
    const { skipAuthRefresh = false, ...fetchOptions } = options;
    const url = endpoint.startsWith("http") ? endpoint : `${API_URL}${endpoint}`;

    const response = await fetch(url, {
        ...fetchOptions,
        credentials: "include"
    });

    const shouldSkip = skipAuthRefresh || NO_REFRESH_ENDPOINTS.some((path) => endpoint.startsWith(path));

    if (response.status === 401 && !shouldSkip) {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
            return fetch(url, {
                ...fetchOptions,
                credentials: "include"
            });
        }
        if (unauthorizedHandler) {
            unauthorizedHandler();
        }
    }

    return response;
};
