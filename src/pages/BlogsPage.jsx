import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

const BlogsPage = () => {
  const { token, user } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [error, setError] = useState("");

  const loadBlogs = async () => {
    try {
      const data = await apiRequest("/blogs", {}, token);
      setBlogs(data.blogs);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadBlogs();
  }, []);

  const onDelete = async (id) => {
    if (!window.confirm("Delete this blog?")) {
      return;
    }

    try {
      await apiRequest(`/blogs/${id}`, { method: "DELETE" }, token);
      await loadBlogs();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section>
      <div className="split-header">
        <h2>Blog Manager</h2>
        <Link to="/blogs/new" className="primary-link">New Blog</Link>
      </div>

      {error && <div className="error-box">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Status</th>
              <th>Author</th>
              <th>Updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {blogs.map((blog) => (
              <tr key={blog._id}>
                <td>{blog.title}</td>
                <td><span className={`pill ${blog.status}`}>{blog.status}</span></td>
                <td>{blog.author?.name}</td>
                <td>{new Date(blog.updatedAt).toLocaleDateString()}</td>
                <td>
                  <div className="inline-actions">
                    <Link to={`/blogs/${blog._id}`}>Edit</Link>
                    {(user?.role !== "author" || blog.author?._id === user.id) && (
                      <button className="link-btn" type="button" onClick={() => onDelete(blog._id)}>
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {blogs.length === 0 && (
              <tr>
                <td colSpan="5">No blogs found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default BlogsPage;
