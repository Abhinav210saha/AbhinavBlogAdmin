import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest, uploadFile, API_BASE_URL } from "../api/client";
import { useAuth } from "../context/AuthContext";

const emptyForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  metaTitle: "",
  metaDescription: "",
  canonicalUrl: "",
  featureImage: { url: "", alt: "" },
  openGraph: { title: "", description: "", image: "" },
  twitterCard: { cardType: "summary_large_image", title: "", description: "", image: "" },
  tags: [],
  categories: [],
  status: "draft",
  faqRaw: "",
  internalRaw: "",
  externalRaw: ""
};

const parseLinePairs = (raw) =>
  raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [title, url] = line.split("|");
      return { title: (title || "").trim(), url: (url || "").trim() };
    })
    .filter((item) => item.title || item.url);

const parseFaq = (raw) =>
  raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [question, answer] = line.split("|");
      return { question: (question || "").trim(), answer: (answer || "").trim() };
    })
    .filter((item) => item.question && item.answer);

const markdownPreview = (content) => {
  return content
    .split("\n")
    .map((line) => {
      if (line.startsWith("### ")) return `<h3>${line.replace("### ", "")}</h3>`;
      if (line.startsWith("## ")) return `<h2>${line.replace("## ", "")}</h2>`;
      if (line.startsWith("# ")) return `<h1>${line.replace("# ", "")}</h1>`;
      return `<p>${line}</p>`;
    })
    .join("");
};

const BlogEditorPage = () => {
  const { token } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [taxonomy, setTaxonomy] = useState({ categories: [], tags: [] });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const taxData = await apiRequest("/taxonomy", {}, token);
      setTaxonomy(taxData);

      if (!id) {
        return;
      }

      const blogData = await apiRequest(`/blogs/${id}`, {}, token);
      const blog = blogData.blog;
      setForm({
        title: blog.title,
        slug: blog.slug,
        excerpt: blog.excerpt || "",
        content: blog.content,
        metaTitle: blog.metaTitle,
        metaDescription: blog.metaDescription,
        canonicalUrl: blog.canonicalUrl || "",
        featureImage: blog.featureImage || { url: "", alt: "" },
        openGraph: blog.openGraph || { title: "", description: "", image: "" },
        twitterCard: blog.twitterCard || {
          cardType: "summary_large_image",
          title: "",
          description: "",
          image: ""
        },
        tags: blog.tags.map((tag) => tag._id),
        categories: blog.categories.map((cat) => cat._id),
        status: blog.status,
        faqRaw: (blog.faq || []).map((item) => `${item.question}|${item.answer}`).join("\n"),
        internalRaw: (blog.internalLinks || []).map((item) => `${item.title}|${item.url}`).join("\n"),
        externalRaw: (blog.externalLinks || []).map((item) => `${item.title}|${item.url}`).join("\n")
      });
    };

    load().catch((err) => setError(err.message));
  }, [id, token]);

  const previewHtml = useMemo(() => markdownPreview(form.content), [form.content]);

  const onChange = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const onImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const response = await uploadFile(file, token);
      setForm((current) => ({
        ...current,
        featureImage: { ...current.featureImage, url: `${API_BASE_URL.replace("/api", "")}${response.file.url}` }
      }));
    } catch (err) {
      setError(err.message);
    }
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      ...form,
      faq: parseFaq(form.faqRaw),
      internalLinks: parseLinePairs(form.internalRaw),
      externalLinks: parseLinePairs(form.externalRaw)
    };

    try {
      if (id) {
        await apiRequest(`/blogs/${id}`, { method: "PUT", body: JSON.stringify(payload) }, token);
      } else {
        await apiRequest("/blogs", { method: "POST", body: JSON.stringify(payload) }, token);
      }
      navigate("/blogs");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <h2>{id ? "Edit Blog" : "Create Blog"}</h2>
      {error && <div className="error-box">{error}</div>}

      <form className="editor-grid" onSubmit={onSubmit}>
        <div className="card">
          <label>Title</label>
          <input value={form.title} onChange={(e) => onChange("title", e.target.value)} required />

          <label>Slug</label>
          <input value={form.slug} onChange={(e) => onChange("slug", e.target.value)} />

          <label>Excerpt</label>
          <textarea value={form.excerpt} onChange={(e) => onChange("excerpt", e.target.value)} rows="2" />

          <label>Content (Markdown headings supported)</label>
          <textarea value={form.content} onChange={(e) => onChange("content", e.target.value)} rows="12" required />

          <div className="two-col">
            <div>
              <label>Status</label>
              <select value={form.status} onChange={(e) => onChange("status", e.target.value)}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div>
              <label>Feature Image Upload</label>
              <input type="file" accept="image/*" onChange={onImageUpload} />
            </div>
          </div>

          <button type="submit" disabled={saving}>{saving ? "Saving..." : "Save Blog"}</button>
        </div>

        <div className="card">
          <h3>SEO Fields</h3>
          <label>Meta Title</label>
          <input value={form.metaTitle} onChange={(e) => onChange("metaTitle", e.target.value)} required />

          <label>Meta Description</label>
          <textarea value={form.metaDescription} onChange={(e) => onChange("metaDescription", e.target.value)} rows="3" required />

          <label>Canonical URL</label>
          <input value={form.canonicalUrl} onChange={(e) => onChange("canonicalUrl", e.target.value)} />

          <label>Feature Image URL</label>
          <input
            value={form.featureImage.url}
            onChange={(e) =>
              setForm((c) => ({ ...c, featureImage: { ...c.featureImage, url: e.target.value } }))
            }
          />

          <label>Feature Image Alt</label>
          <input
            value={form.featureImage.alt}
            onChange={(e) =>
              setForm((c) => ({ ...c, featureImage: { ...c.featureImage, alt: e.target.value } }))
            }
          />

          <label>OG Title</label>
          <input
            value={form.openGraph.title}
            onChange={(e) => setForm((c) => ({ ...c, openGraph: { ...c.openGraph, title: e.target.value } }))}
          />

          <label>OG Description</label>
          <textarea
            value={form.openGraph.description}
            onChange={(e) =>
              setForm((c) => ({ ...c, openGraph: { ...c.openGraph, description: e.target.value } }))
            }
            rows="2"
          />

          <label>OG Image</label>
          <input
            value={form.openGraph.image}
            onChange={(e) => setForm((c) => ({ ...c, openGraph: { ...c.openGraph, image: e.target.value } }))}
          />

          <label>Twitter Card Type</label>
          <select
            value={form.twitterCard.cardType}
            onChange={(e) =>
              setForm((c) => ({ ...c, twitterCard: { ...c.twitterCard, cardType: e.target.value } }))
            }
          >
            <option value="summary_large_image">summary_large_image</option>
            <option value="summary">summary</option>
          </select>

          <label>Twitter Title</label>
          <input
            value={form.twitterCard.title}
            onChange={(e) =>
              setForm((c) => ({ ...c, twitterCard: { ...c.twitterCard, title: e.target.value } }))
            }
          />

          <label>Twitter Description</label>
          <textarea
            value={form.twitterCard.description}
            onChange={(e) =>
              setForm((c) => ({ ...c, twitterCard: { ...c.twitterCard, description: e.target.value } }))
            }
            rows="2"
          />

          <label>Twitter Image</label>
          <input
            value={form.twitterCard.image}
            onChange={(e) =>
              setForm((c) => ({ ...c, twitterCard: { ...c.twitterCard, image: e.target.value } }))
            }
          />

          <label>FAQ (Question|Answer per line)</label>
          <textarea value={form.faqRaw} onChange={(e) => onChange("faqRaw", e.target.value)} rows="4" />

          <label>Internal Links (Title|URL per line)</label>
          <textarea
            value={form.internalRaw}
            onChange={(e) => onChange("internalRaw", e.target.value)}
            rows="3"
          />

          <label>External Links (Title|URL per line)</label>
          <textarea
            value={form.externalRaw}
            onChange={(e) => onChange("externalRaw", e.target.value)}
            rows="3"
          />

          <label>Categories</label>
          <select
            multiple
            value={form.categories}
            onChange={(e) =>
              onChange(
                "categories",
                Array.from(e.target.selectedOptions).map((option) => option.value)
              )
            }
          >
            {taxonomy.categories.map((cat) => (
              <option key={cat._id} value={cat._id}>{cat.name}</option>
            ))}
          </select>

          <label>Tags</label>
          <select
            multiple
            value={form.tags}
            onChange={(e) =>
              onChange(
                "tags",
                Array.from(e.target.selectedOptions).map((option) => option.value)
              )
            }
          >
            {taxonomy.tags.map((tag) => (
              <option key={tag._id} value={tag._id}>{tag.name}</option>
            ))}
          </select>
        </div>

        <div className="card preview-block">
          <h3>Preview</h3>
          <p className="muted">Quick blog preview with heading structure for TOC generation.</p>
          <article dangerouslySetInnerHTML={{ __html: previewHtml }} />
        </div>
      </form>
    </section>
  );
};

export default BlogEditorPage;
