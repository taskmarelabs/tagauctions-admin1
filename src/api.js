const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://187.53.128.37:8000/api'
).replace(/\/+$/, '');

const TOKEN_KEY = 'tag_admin_token';
const REFRESH_KEY = 'tag_admin_refresh_token';

export function getStoredTokens() {
  return {
    token: localStorage.getItem(TOKEN_KEY),
    refreshToken: localStorage.getItem(REFRESH_KEY),
  };
}

export function setStoredTokens(token, refreshToken) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);

  if (refreshToken) localStorage.setItem(REFRESH_KEY, refreshToken);
  else localStorage.removeItem(REFRESH_KEY);
}

export function clearStoredTokens() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

let refreshPromise = null;

async function refreshAdminToken() {
  if (refreshPromise) return refreshPromise;
  const { refreshToken } = getStoredTokens();
  if (!refreshToken) return false;

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${BASE_URL}/admin/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      setStoredTokens(data.token, data.refresh_token || refreshToken);
      return true;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiRequest(path, options = {}, retry = true) {
  const { token } = getStoredTokens();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${BASE_URL}${path}`, {
    method: options.method || 'GET',
    headers,
    body:
      options.body && !isFormData && typeof options.body !== 'string'
        ? JSON.stringify(options.body)
        : options.body,
  });

  if (res.status === 401 && retry && !path.startsWith('/admin/auth/')) {
    const refreshed = await refreshAdminToken();
    if (refreshed) {
      return apiRequest(path, options, false);
    }
    clearStoredTokens();
    window.dispatchEvent(new Event('admin-auth-expired'));
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const msg = data?.error || data?.message || `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return data;
}

export async function uploadImageFile(file) {
  const form = new FormData();
  form.append('image', file);
  return apiRequest('/admin/upload', { method: 'POST', body: form });
}
