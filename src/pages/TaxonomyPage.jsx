import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

const TaxonomyPage = () => {
  const { token } = useAuth();
  const [taxonomy, setTaxonomy] = useState({ categories: [], tags: [] });
  const [categoryName, setCategoryName] = useState("");
  const [tagName, setTagName] = useState("");
  const [error, setError] = useState("");

  const loadTaxonomy = async () => {
    const data = await apiRequest("/taxonomy", {}, token);
    setTaxonomy(data);
  };

  useEffect(() => {
    loadTaxonomy().catch((err) => setError(err.message));
  }, []);

  const createCategory = async (event) => {
    event.preventDefault();
    try {
      await apiRequest("/taxonomy/categories", { method: "POST", body: JSON.stringify({ name: categoryName }) }, token);
      setCategoryName("");
      await loadTaxonomy();
    } catch (err) {
      setError(err.message);
    }
  };

  const createTag = async (event) => {
    event.preventDefault();
    try {
      await apiRequest("/taxonomy/tags", { method: "POST", body: JSON.stringify({ name: tagName }) }, token);
      setTagName("");
      await loadTaxonomy();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section>
      <h2>Tags & Categories</h2>
      {error && <div className="error-box">{error}</div>}

      <div className="grid two-cards">
        <form className="card" onSubmit={createCategory}>
          <h3>Create Category</h3>
          <div className="inline-actions">
            <input value={categoryName} onChange={(e) => setCategoryName(e.target.value)} required />
            <button type="submit">Add</button>
          </div>
          <ul>
            {taxonomy.categories.map((category) => (
              <li key={category._id}>{category.name}</li>
            ))}
          </ul>
        </form>

        <form className="card" onSubmit={createTag}>
          <h3>Create Tag</h3>
          <div className="inline-actions">
            <input value={tagName} onChange={(e) => setTagName(e.target.value)} required />
            <button type="submit">Add</button>
          </div>
          <ul>
            {taxonomy.tags.map((tag) => (
              <li key={tag._id}>{tag.name}</li>
            ))}
          </ul>
        </form>
      </div>
    </section>
  );
};

export default TaxonomyPage;
