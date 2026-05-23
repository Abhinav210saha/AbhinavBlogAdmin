import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

const UsersPage = () => {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "author" });

  const loadUsers = async () => {
    const data = await apiRequest("/users", {}, token);
    setUsers(data.users);
  };

  useEffect(() => {
    loadUsers().catch((err) => setError(err.message));
  }, []);

  const createUser = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await apiRequest(
        "/auth/admin-create",
        { method: "POST", body: JSON.stringify({ ...form, status: "active" }) },
        token
      );
      setForm({ name: "", email: "", password: "", role: "author" });
      await loadUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  const updateUser = async (userId, patch) => {
    try {
      await apiRequest(`/users/${userId}`, { method: "PUT", body: JSON.stringify(patch) }, token);
      await loadUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section>
      <h2>User Management</h2>
      {error && <div className="error-box">{error}</div>}

      <form className="card" onSubmit={createUser}>
        <h3>Create User</h3>
        <div className="three-col">
          <input
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm((c) => ({ ...c, name: e.target.value }))}
            required
          />
          <input
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((c) => ({ ...c, email: e.target.value }))}
            required
          />
          <input
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm((c) => ({ ...c, password: e.target.value }))}
            required
          />
          <select value={form.role} onChange={(e) => setForm((c) => ({ ...c, role: e.target.value }))}>
            <option value="viewer">viewer</option>
            <option value="author">author</option>
            <option value="editor">editor</option>
            <option value="super_admin">super_admin</option>
          </select>
          <button type="submit">Create</button>
        </div>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Update</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <select value={user.role} onChange={(e) => updateUser(user._id, { role: e.target.value })}>
                    <option value="viewer">viewer</option>
                    <option value="author">author</option>
                    <option value="editor">editor</option>
                    <option value="super_admin">super_admin</option>
                  </select>
                </td>
                <td>
                  <select value={user.status} onChange={(e) => updateUser(user._id, { status: e.target.value })}>
                    <option value="active">active</option>
                    <option value="inactive">inactive</option>
                  </select>
                </td>
                <td>
                  <button type="button" className="link-btn" onClick={() => updateUser(user._id, user)}>
                    Save
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default UsersPage;
