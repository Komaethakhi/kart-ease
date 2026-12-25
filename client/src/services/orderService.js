import api from "./api";

export const createOrder = (payload) =>
  api.post("/orders", payload).then((res) => res.data.order);

export const getMyOrders = (signal) =>
  api.get("/orders/my-orders", { signal }).then((res) => res.data.orders);

export const getOrderById = (id, signal) =>
  api.get(`/orders/${id}`, { signal }).then((res) => res.data.order);

export const cancelOrder = (id) =>
  api.patch(`/orders/${id}/cancel`).then((res) => res.data.order);