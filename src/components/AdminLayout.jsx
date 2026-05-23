import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navForRole = (role) => {
  const common = [
    { to: "/", label: "Dashboard" },
    { to: "/blogs", label: "Blogs" }
  ];

  if (["super_admin", "editor"].includes(role)) {
    common.push({ to: "/taxonomy", label: "Tags & Categories" });
  }

  if (role === "super_admin") {
    common.push({ to: "/users", label: "Users" });
  }

  return common;
};

const AdminLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const links = navForRole(user?.role || "viewer");

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <h1>Orbit CMS</h1>
        <p>{user?.role?.replace("_", " ")}</p>
        <nav>
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={location.pathname === link.to ? "active" : ""}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <button className="ghost-btn" onClick={logout} type="button">
          Logout
        </button>
      </aside>
      <main className="panel-content">{children}</main>
    </div>
  );
};

export default AdminLayout;
