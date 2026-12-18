import { useEffect, useState } from "react";
import { getOrderById } from "../services/orderService";

export default function useOrder(id) {
  const [state, setState] = useState({ order: null, loading: true, error: "" });

  useEffect(() => {
    const controller = new AbortController();
    setState({ order: null, loading: true, error: "" });

    getOrderById(id, controller.signal)
      .then((order) => setState({ order, loading: false, error: "" }))
      .catch((err) => {
        if (err.code === "ERR_CANCELED") return;
        setState({
          order: null,
          loading: false,
          error: err.response?.data?.message || "Could not load this order.",
        });
      });

    return () => controller.abort();
  }, [id]);

  return state;
}