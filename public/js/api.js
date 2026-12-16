const TOKEN_KEY = "starlog_token";

export function getToken() {
    return sessionStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
    sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
    sessionStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest(
    endpoint,
    {
        method = "GET",
        body,
        auth = true
    } = {}
) {
    const headers = {
        Accept: "application/json"
    };

    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    if (auth) {
        const token = getToken();

        if (!token) {
            throw new Error("로그인이 필요합니다.");
        }

        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`/api${endpoint}`, {
        method,
        headers,
        body: body !== undefined
            ? JSON.stringify(body)
            : undefined
    });

    if (response.status === 204) {
        return null;
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        if (response.status === 401 && auth) {
            clearToken();

            window.dispatchEvent(
                new Event("starlog:unauthorized")
            );
        }

        const error = new Error(
            data.error || "요청 처리에 실패했습니다."
        );

        error.status = response.status;

        throw error;
    }

    return data;
}

// 회원가입 및 로그인
export const authAPI = {
    register(data) {
        return apiRequest("/auth/register", {
            method: "POST",
            body: data,
            auth: false
        });
    },

    async login(data) {
        const result = await apiRequest("/auth/login", {
            method: "POST",
            body: data,
            auth: false
        });

        setToken(result.token);

        return result;
    },

    me() {
        return apiRequest("/me");
    },

    logout() {
        clearToken();
    }
};

// 관측 계획 관리
export const plansAPI = {
    list(filters = {}) {
        const params = new URLSearchParams(filters);
        const query = params.toString();

        return apiRequest(
            `/plans${query ? `?${query}` : ""}`
        );
    },

    get(id) {
        return apiRequest(`/plans/${id}`);
    },

    create(data) {
        return apiRequest("/plans", {
            method: "POST",
            body: data
        });
    },

    update(id, data) {
        return apiRequest(`/plans/${id}`, {
            method: "PATCH",
            body: data
        });
    },

    remove(id) {
        return apiRequest(`/plans/${id}`, {
            method: "DELETE"
        });
    },

    cancel(id) {
        return apiRequest(`/plans/${id}/cancel`, {
            method: "PATCH"
        });
    },

    complete(id, data) {
        return apiRequest(`/plans/${id}/complete`, {
            method: "POST",
            body: data
        });
    }
};

// 관측 기록 관리
export const recordsAPI = {
    list() {
        return apiRequest("/records");
    },

    get(id) {
        return apiRequest(`/records/${id}`);
    },

    update(id, data) {
        return apiRequest(`/records/${id}`, {
            method: "PATCH",
            body: data
        });
    }
};