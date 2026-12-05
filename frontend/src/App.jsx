import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute, { PublicOnlyRoute } from './components/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import ArticleCreatePage from './pages/ArticleCreatePage';
import ArticleDetailPage from './pages/ArticleDetailPage';
import ArticleEditPage from './pages/ArticleEditPage';
import ArticlesPage from './pages/ArticlesPage';
import AskPage from './pages/AskPage';
import CategoriesPage from './pages/CategoriesPage';
<<<<<<< HEAD
import CollectionDetailPage from './pages/CollectionDetailPage';
import CollectionsPage from './pages/CollectionsPage';
import DashboardPage from './pages/DashboardPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import ProfilePage from './pages/ProfilePage';
import ResetPasswordPage from './pages/ResetPasswordPage';
=======
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
import SearchPage from './pages/SearchPage';
import UsersPage from './pages/UsersPage';
import VersionHistoryPage from './pages/VersionHistoryPage';
import { ADMIN_ROLES, CONTRIBUTOR_ROLES } from './utils/permissions';

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <LoginPage />
          </PublicOnlyRoute>
        }
      />
      <Route
<<<<<<< HEAD
        path="/forgot-password"
        element={
          <PublicOnlyRoute>
            <ForgotPasswordPage />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/reset-password"
        element={
          <PublicOnlyRoute>
            <ResetPasswordPage />
          </PublicOnlyRoute>
        }
      />
      <Route
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="articles" element={<ArticlesPage />} />
        <Route
          path="articles/new"
          element={
            <ProtectedRoute roles={CONTRIBUTOR_ROLES}>
              <ArticleCreatePage />
            </ProtectedRoute>
          }
        />
        <Route path="articles/:id" element={<ArticleDetailPage />} />
        <Route
          path="articles/:id/edit"
          element={
            <ProtectedRoute roles={CONTRIBUTOR_ROLES}>
              <ArticleEditPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="articles/:id/versions"
          element={
            <ProtectedRoute roles={CONTRIBUTOR_ROLES}>
              <VersionHistoryPage />
            </ProtectedRoute>
          }
        />
        <Route path="search" element={<SearchPage />} />
        <Route path="ask" element={<AskPage />} />
        <Route path="categories" element={<CategoriesPage />} />
<<<<<<< HEAD
        <Route path="collections" element={<CollectionsPage />} />
        <Route path="collections/:id" element={<CollectionDetailPage />} />
        <Route path="profile" element={<ProfilePage />} />
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
        <Route
          path="users"
          element={
            <ProtectedRoute roles={ADMIN_ROLES}>
              <UsersPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
