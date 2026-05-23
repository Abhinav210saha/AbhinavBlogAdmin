import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

const DashboardPage = () => {
  const { token, user } = useAuth();
  const [stats, setStats] = useState({ blogs: 0, published: 0, draft: 0, categories: 0, tags: 0 });

  useEffect(() => {
    const load = async () => {
      const [blogsData, taxData] = await Promise.all([
        apiRequest("/blogs", {}, token),
        apiRequest("/taxonomy", {}, token)
      ]);

      const published = blogsData.blogs.filter((blog) => blog.status === "published").length;
      setStats({
        blogs: blogsData.blogs.length,
        draft: blogsData.blogs.length - published,
        published,
        categories: taxData.categories.length,
        tags: taxData.tags.length
      });
    };

    load().catch(() => null);
  }, [token]);

  return (
    <section>
      <h2>Welcome, {user?.name}</h2>
      <p className="muted">Track content production, SEO readiness, and publishing flow.</p>

      <div className="grid cards">
        <article className="card"><h3>Total Blogs</h3><strong>{stats.blogs}</strong></article>
        <article className="card"><h3>Published</h3><strong>{stats.published}</strong></article>
        <article className="card"><h3>Drafts</h3><strong>{stats.draft}</strong></article>
        <article className="card"><h3>Categories</h3><strong>{stats.categories}</strong></article>
        <article className="card"><h3>Tags</h3><strong>{stats.tags}</strong></article>
      </div>

      <div className="card">
        <h3>Quick Actions</h3>
        <div className="inline-actions">
          <Link to="/blogs/new" className="chip-link">Create Blog</Link>
          <Link to="/blogs" className="chip-link">Manage Blogs</Link>
          {["super_admin", "editor"].includes(user?.role) && (
            <Link to="/taxonomy" className="chip-link">Manage Tags/Categories</Link>
          )}
        </div>
      </div>
    </section>
  );
};

export default DashboardPage;
