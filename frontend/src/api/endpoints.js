export const ENDPOINTS = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    me: '/auth/me',
  },
  users: {
    root: '/users',
    byId: (id) => `/users/${id}`,
  },
  categories: {
    root: '/categories',
    byId: (id) => `/categories/${id}`,
  },
  articles: {
    root: '/articles',
    search: '/articles/search',
    byId: (id) => `/articles/${id}`,
    versions: (id) => `/articles/${id}/versions`,
    version: (id, versionId) => `/articles/${id}/versions/${versionId}`,
    restore: (id, versionId) => `/articles/${id}/versions/${versionId}/restore`,
    compare: (id) => `/articles/${id}/compare`,
  },
  tags: { root: '/tags' },
  dashboard: { stats: '/dashboard/stats' },
  ai: {
    status: '/ai/status',
    suggestMetadata: '/ai/suggest-metadata',
    ask: '/ai/ask',
    write: '/ai/write',
  },
};
