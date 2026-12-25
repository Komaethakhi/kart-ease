import api from "./api";

export const getProducts = (params, signal) =>
  api.get("/products", { params, signal }).then((res) => {
    if (!res.data || !Array.isArray(res.data.products)) {
      throw new Error("Invalid response from server. Check VITE_API_URL.");
    }
    return res.data;
  });

export const getCategories = (signal) =>
  api.get("/categories", { signal }).then((res) => {
    if (!Array.isArray(res.data?.categories)) {
      throw new Error("Invalid categories response");
    }
    return res.data.categories;
  });

export const getProductById = (id, signal) =>
  api.get(`/products/${id}`, { signal }).then((res) => {
    if (!res.data?.product) throw new Error("Invalid response from server.");
    return res.data.product;
  });