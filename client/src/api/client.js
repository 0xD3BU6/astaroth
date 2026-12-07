/** Tiny fetch wrapper around the Express API. Base URL is proxied by Vite in dev. */
const BASE = import.meta.env.VITE_API_BASE || '/api';

const KEY_STORAGE = 'admin-key';

export const adminKey = {
  get: () => {
    try {
      return localStorage.getItem(KEY_STORAGE) || '';
    } catch {
      return '';
    }
  },
  set: (value) => {
    try {
      localStorage.setItem(KEY_STORAGE, value);
    } catch {
      /* storage unavailable */
    }
  },
  clear: () => {
    try {
      localStorage.removeItem(KEY_STORAGE);
    } catch {
      /* storage unavailable */
    }
  },
};

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

/** Same as request(), but attaches the admin key header. */
function adminRequest(path, options = {}, key = adminKey.get()) {
  return request(path, {
    ...options,
    headers: { 'x-admin-key': key, ...options.headers },
  });
}

const qs = (params = {}) => {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null);
  return entries.length ? `?${new URLSearchParams(entries)}` : '';
};

export const api = {
  // public
  listPosts: (params) => request(`/posts${qs(params)}`),
  getPost: (slug) => request(`/posts/${slug}`),
  registerView: (slug) => request(`/posts/${slug}/view`, { method: 'POST' }),
  tags: () => request('/tags'),
  search: (q, params = {}) => request(`/search${qs({ q, ...params })}`),
  stats: () => request('/stats'),
  contact: (payload) => request('/contact', { method: 'POST', body: JSON.stringify(payload) }),

  // admin
  admin: {
    verify: (key) => adminRequest('/admin/verify', {}, key),
    listPosts: () => adminRequest('/admin/posts'),
    getPost: (slug) => adminRequest(`/admin/posts/${slug}`),
    createPost: (payload) =>
      adminRequest('/posts', { method: 'POST', body: JSON.stringify(payload) }),
    updatePost: (slug, payload) =>
      adminRequest(`/posts/${slug}`, { method: 'PUT', body: JSON.stringify(payload) }),
    deletePost: (slug) => adminRequest(`/posts/${slug}`, { method: 'DELETE' }),
    listMessages: () => adminRequest('/admin/messages'),
    updateMessage: (id, handled) =>
      adminRequest(`/admin/messages/${id}`, { method: 'PATCH', body: JSON.stringify({ handled }) }),
    deleteMessage: (id) => adminRequest(`/admin/messages/${id}`, { method: 'DELETE' }),
  },
};
