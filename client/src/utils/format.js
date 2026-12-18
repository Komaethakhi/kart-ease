export const formatPrice = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

export const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const shortId = (id) => String(id).slice(-8).toUpperCase();

export const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");