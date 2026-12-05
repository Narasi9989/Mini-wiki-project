export const ENDPOINTS = {
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    me: '/auth/me',
<<<<<<< HEAD
    refresh: '/auth/refresh',
    logout: '/auth/logout',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
    changePassword: '/auth/change-password',
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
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
<<<<<<< HEAD
  collections: {
    root: '/collections',
    byId: (id) => `/collections/${id}`,
    addArticle: (id, articleId) => `/collections/${id}/articles/${articleId}`,
    removeArticle: (id, articleId) => `/collections/${id}/articles/${articleId}`,
  },
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
  dashboard: { stats: '/dashboard/stats' },
  ai: {
    status: '/ai/status',
    suggestMetadata: '/ai/suggest-metadata',
    ask: '/ai/ask',
    write: '/ai/write',
  },
};
<<<<<<< HEAD

=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
