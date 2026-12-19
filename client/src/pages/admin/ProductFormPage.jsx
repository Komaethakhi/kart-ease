import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ProductForm from "../../components/ProductForm";
import { getProductById } from "../../services/productService";
import { createProduct, getAdminCategories, updateProduct } from "../../services/adminService";

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError("");

    Promise.all([
      getAdminCategories(controller.signal),
      isEdit ? getProductById(id, controller.signal) : Promise.resolve(null),
    ])
      .then(([cats, prod]) => {
        setCategories(cats);
        setProduct(prod);
      })
      .catch((err) => {
        if (err.code === "ERR_CANCELED") return;
        setLoadError(err.response?.data?.message || "Could not load the form data.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [id, isEdit]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setServerError("");

    try {
      if (isEdit) await updateProduct(id, payload);
      else await createProduct(payload);

      navigate("/admin/products", {
        state: { notice: isEdit ? "Product updated" : "Product created" },
      });
    } catch (err) {
      setServerError(err.response?.data?.message || "Could not save the product.");
      setSubmitting(false);
    }
  };

  if (loading) return <p className="state">Loading...</p>;

  if (loadError) {
    return (
      <div>
        <p className="state error">{loadError}</p>
        <p className="state"><Link to="/admin/products" className="btn">Back to products</Link></p>
      </div>
    );
  }

  return (
    <div>
      <p className="muted breadcrumb">
        <Link to="/admin/products">Products</Link> / {isEdit ? "Edit" : "New"}
      </p>
      <h1>{isEdit ? "Edit product" : "Add product"}</h1>

      <ProductForm
        product={product}
        categories={categories}
        onSubmit={handleSubmit}
        submitting={submitting}
        serverError={serverError}
        submitLabel={isEdit ? "Save changes" : "Create product"}
      />
    </div>
  );
}