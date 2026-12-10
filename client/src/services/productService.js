import api from "./api";

export const getProducts = (params, signal) =>
  api.get("/products", { params, signal }).then((res) => res.data);

export const getCategories = () =>
  api.get("/categories").then((res) => res.data.categories);