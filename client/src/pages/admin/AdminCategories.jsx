import { useEffect, useState } from "react";
import {
  createCategory,
  deleteCategory,
  getAdminCategories,
  updateCategory,
} from "../../services/adminService";

const emptyForm = { name: "", description: "", image: "" };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    getAdminCategories(controller.signal)
      .then(setCategories)
      .catch((err) => {
        if (err.code === "ERR_CANCELED") return;
        setError(err.response?.data?.message || "Could not load categories.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [reload]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(t);
  }, [notice]);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setFormErrors((er) => ({ ...er, [e.target.name]: "" }));
    setFormError("");
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Category name is required";

    if (form.image.trim()) {
      try {
        const url = new URL(form.image.trim());
        if (!["http:", "https:"].includes(url.protocol)) throw new Error("bad protocol");
      } catch {
        e.image = "Enter a valid http(s) image URL";
      }
    }
    return e;
  };

  const cancelEdit = () => {
    setForm(emptyForm);
    setEditingId("");
    setFormErrors({});
    setFormError("");
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setFormErrors(e);
    if (Object.keys(e).length) return;

    setSubmitting(true);
    setFormError("");
    setNotice("");
    setActionError("");

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
    };

    try {
      if (editingId) {
        await updateCategory(editingId, payload);
        setNotice("Category updated");
      } else {
        await createCategory(payload);
        setNotice("Category created");
      }
      cancelEdit();
      setReload((n) => n + 1);
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not save the category.");
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (c) => {
    setEditingId(c._id);
    setForm({ name: c.name, description: c.description || "", image: c.image || "" });
    setFormErrors({});
    setFormError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const runAction = async (category, action, message) => {
    setBusyId(category._id);
    setActionError("");
    setNotice("");

    try {
      await action();
      setNotice(message);
      setReload((n) => n + 1);
    } catch (err) {
      setActionError(err.response?.data?.message || "Action failed. Try again.");
    } finally {
      setBusyId("");
    }
  };

  const toggleActive = (c) =>
    runAction(
      c,
      () => updateCategory(c._id, { isActive: !c.isActive }),
      `${c.name} is now ${c.isActive ? "inactive" : "active"}`
    );

  const remove = (c) => {
    if (!window.confirm(`Delete category "${c.name}" permanently?`)) return;
    if (editingId === c._id) cancelEdit();
    runAction(c, () => deleteCategory(c._id), `${c.name} deleted`);
  };

  return (
    <div>
      <h1>Categories</h1>

      <form className="auth-card cat-form" onSubmit={handleSubmit} noValidate>
        <h2>{editingId ? "Edit category" : "Add category"}</h2>

        {formError && <p className="form-error">{formError}</p>}

        <label className="field">
          Name
          <input name="name" value={form.name} onChange={handleChange} />
          {formErrors.name && <span className="field-error">{formErrors.name}</span>}
        </label>

        <label className="field">
          Description (optional)
          <input name="description" value={form.description} onChange={handleChange} />
        </label>

        <label className="field">
          Image URL (optional)
          <input name="image" placeholder="https://..." value={form.image} onChange={handleChange} />
          {formErrors.image && <span className="field-error">{formErrors.image}</span>}
        </label>

        <div className="details-actions">
          <button className="btn" disabled={submitting}>
            {submitting ? "Saving..." : editingId ? "Save changes" : "Add category"}
          </button>
          {editingId && (
            <button type="button" className="btn btn-outline" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {notice && <p className="notice">{notice}</p>}
      {actionError && <p className="form-error">{actionError}</p>}

      {loading && categories.length === 0 && <p className="state">Loading categories...</p>}
      {!loading && error && <p className="state error">{error}</p>}
      {!loading && !error && categories.length === 0 && (
        <p className="state">No categories yet. Add your first one above.</p>
      )}

      {!error && categories.length > 0 && (
        <div className={loading ? "table-wrap faded" : "table-wrap"}>
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Products</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => {
                const busy = busyId === c._id;
                const inUse = c.productCount > 0;

                return (
                  <tr key={c._id}>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.description || <span className="muted">None</span>}</td>
                    <td>{c.productCount}</td>
                    <td>
                      <span className={`status ${c.isActive ? "status-delivered" : "status-cancelled"}`}>
                        {c.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => startEdit(c)}>
                          Edit
                        </button>
                        <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => toggleActive(c)}>
                          {c.isActive ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          className="link-btn"
                          disabled={busy || inUse}
                          title={inUse ? "Products use this category. Deactivate it instead." : "Delete"}
                          onClick={() => remove(c)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}