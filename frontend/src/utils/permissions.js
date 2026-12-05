export const ROLES = Object.freeze({ ADMIN: 'ADMIN', EDITOR: 'EDITOR', VIEWER: 'VIEWER' });

export const CONTRIBUTOR_ROLES = [ROLES.ADMIN, ROLES.EDITOR];
export const ADMIN_ROLES = [ROLES.ADMIN];

<<<<<<< HEAD
export const ARTICLE_STATUSES = ['DRAFT', 'IN_REVIEW', 'PUBLISHED', 'NEEDS_UPDATE', 'ARCHIVED'];
=======
export const ARTICLE_STATUSES = ['DRAFT', 'PUBLISHED', 'ARCHIVED'];
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804

const isContributor = (role) => CONTRIBUTOR_ROLES.includes(role);
const isAdmin = (role) => role === ROLES.ADMIN;

export const permissions = {
  manageCategories: isAdmin,
  manageUsers: isAdmin,
  createArticle: isContributor,
  editArticle: (role, article) => isContributor(role) && (article?.status !== 'ARCHIVED' || isAdmin(role)),
  publishArticle: isContributor,
  archiveArticle: isAdmin,
  deleteArticle: isAdmin,
  viewVersions: isContributor,
  seeAllStatuses: isContributor,
  useAIEditorTools: isContributor,
<<<<<<< HEAD
  allowedStatuses: (role) => (isAdmin(role) ? ARTICLE_STATUSES : ['DRAFT', 'IN_REVIEW', 'PUBLISHED', 'NEEDS_UPDATE']),
=======
  allowedStatuses: (role) => (isAdmin(role) ? ARTICLE_STATUSES : ['DRAFT', 'PUBLISHED']),
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
};
