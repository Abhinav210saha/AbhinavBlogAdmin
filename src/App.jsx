import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./components/AdminLayout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import BlogsPage from "./pages/BlogsPage";
import BlogEditorPage from "./pages/BlogEditorPage";
import UsersPage from "./pages/UsersPage";
import TaxonomyPage from "./pages/TaxonomyPage";

const ProtectedLayout = ({ children, roles }) => (
  <ProtectedRoute roles={roles}>
    <AdminLayout>{children}</AdminLayout>
  </ProtectedRoute>
);

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedLayout roles={["super_admin", "editor", "author"]}>
            <DashboardPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/blogs"
        element={
          <ProtectedLayout roles={["super_admin", "editor", "author"]}>
            <BlogsPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/blogs/new"
        element={
          <ProtectedLayout roles={["super_admin", "editor", "author"]}>
            <BlogEditorPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/blogs/:id"
        element={
          <ProtectedLayout roles={["super_admin", "editor", "author"]}>
            <BlogEditorPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/taxonomy"
        element={
          <ProtectedLayout roles={["super_admin", "editor"]}>
            <TaxonomyPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedLayout roles={["super_admin"]}>
            <UsersPage />
          </ProtectedLayout>
        }
      />
      <Route path="*" element={<LoginPage />} />
    </Routes>
  );
}

export default App;
