import api from "./api";

export const getAdminStats = (signal) =>
  api.get("/admin/stats", { signal }).then((res) => res.data);

export const getAdminProducts = (params, signal) =>
  api.get("/admin/products", { params, signal }).then((res) => res.data);

export const getAdminCategories = (signal) =>
  api.get("/admin/categories", { signal }).then((res) => res.data.categories);

export const createProduct = (data) =>
  api.post("/products", data).then((res) => res.data.product);

export const updateProduct = (id, data) =>
  api.patch(`/products/${id}`, data).then((res) => res.data.product);

export const deleteProduct = (id) =>
  api.delete(`/products/${id}`).then((res) => res.data);