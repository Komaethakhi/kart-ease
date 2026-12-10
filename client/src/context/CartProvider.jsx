import { useEffect, useMemo, useState } from "react";
import { CartContext } from "./cartContext";
import { calculateTotals, getUnitPrice } from "../utils/pricing";

const STORAGE_KEY = "kart-ease-cart";

const loadCart = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

export default function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      /* storage full or blocked, ignore */
    }
  }, [cartItems]);

  const addToCart = (product, qty = 1) => {
    if (product.stock <= 0) {
      return { ok: false, message: "This product is out of stock" };
    }

    const existing = cartItems.find((i) => i._id === product._id);
    const current = existing ? existing.quantity : 0;

    if (current >= product.stock) {
      return {
        ok: false,
        message: `All ${product.stock} available units are already in your cart`,
      };
    }

    const addQty = Math.min(qty, product.stock - current);

    setCartItems((prev) => {
      const found = prev.find((i) => i._id === product._id);
      if (found) {
        return prev.map((i) =>
          i._id === product._id
            ? {
                ...i,
                price: getUnitPrice(product),
                stock: product.stock,
                quantity: Math.min(i.quantity + addQty, product.stock),
              }
            : i
        );
      }
      return [
        ...prev,
        {
          _id: product._id,
          name: product.name,
          brand: product.brand,
          image: product.image,
          price: getUnitPrice(product),
          stock: product.stock,
          quantity: addQty,
        },
      ];
    });

    return {
      ok: true,
      message:
        addQty < qty
          ? `Only ${addQty} more could be added (stock limit reached)`
          : `${product.name} added to cart`,
    };
  };

  const removeFromCart = (id) =>
    setCartItems((prev) => prev.filter((i) => i._id !== id));

  const increaseQuantity = (id) =>
    setCartItems((prev) =>
      prev.map((i) =>
        i._id === id && i.quantity < i.stock ? { ...i, quantity: i.quantity + 1 } : i
      )
    );

  const decreaseQuantity = (id) =>
    setCartItems((prev) =>
      prev.map((i) =>
        i._id === id && i.quantity > 1 ? { ...i, quantity: i.quantity - 1 } : i
      )
    );

  const clearCart = () => setCartItems([]);

  // State-la store pannala, cartItems-la irundhu derive panrom
  const totals = useMemo(() => calculateTotals(cartItems), [cartItems]);

  const value = {
    cartItems,
    totals,
    addToCart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}