import api from "./api";

export const getAdminStats = (signal) =>
  api.get("/admin/stats", { signal }).then((res) => res.data);