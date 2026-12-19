import api from "./api";

export const getAdminStats = (signal) =>
  api.get("/admin/stats", { signal }).then((res) => res.data);

// Products
export const getAdminProducts = (params, signal) =>
  api.get("/admin/products", { params, signal }).then((res) => res.data);

export const createProduct = (data) =>
  api.post("/products", data).then((res) => res.data.product);

export const updateProduct = (id, data) =>
  api.patch(`/products/${id}`, data).then((res) => res.data.product);

export const deleteProduct = (id) =>
  api.delete(`/products/${id}`).then((res) => res.data);

// Categories
export const getAdminCategories = (signal) =>
  api.get("/admin/categories", { signal }).then((res) => res.data.categories);

export const createCategory = (data) =>
  api.post("/categories", data).then((res) => res.data.category);

export const updateCategory = (id, data) =>
  api.patch(`/categories/${id}`, data).then((res) => res.data.category);

export const deleteCategory = (id) =>
  api.delete(`/categories/${id}`).then((res) => res.data);

// Orders
export const getAdminOrders = (params, signal) =>
  api.get("/orders", { params, signal }).then((res) => res.data);

export const updateOrderStatus = (id, status) =>
  api.patch(`/orders/${id}/status`, { status }).then((res) => res.data.order);