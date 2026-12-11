import { Navigate, Route, Routes } from "react-router-dom";
import SiteLayout from "../layouts/SiteLayout";
import HomePage from "../pages/HomePage";
import LoginPage from "../pages/LoginPage";
import CatalogPage from "../pages/CatalogPage";
import AdminMoviesPage from "../pages/AdminMoviesPage";
import NotFoundPage from "../pages/NotFoundPage";
import ProtectedRoute from "../components/ProtectedRoute";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/peliculas"
          element={
            <ProtectedRoute allowedRoles={["admin", "invitado"]}>
              <CatalogPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/peliculas"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminMoviesPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="/panel" element={<Navigate to="/peliculas" replace />} />
    </Routes>
  );
}
