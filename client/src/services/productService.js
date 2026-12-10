import api from "./api";

export const getProducts = (params, signal) =>
  api.get("/products", { params, signal }).then((res) => res.data);

export const getCategories = () =>
  api.get("/categories").then((res) => res.data.categories);

export const getProductById = (id, signal) =>
  api.get(`/products/${id}`, { signal }).then((res) => {
    if (!res.data?.product) throw new Error("Invalid response from server.");
    return res.data.product;
  });