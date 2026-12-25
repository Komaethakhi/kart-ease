import { useEffect, useState } from "react";
import { AuthContext } from "./authContext";
import { TOKEN_KEY } from "../services/api";
import { fetchMe, loginUser, registerUser, updateProfile } from "../services/authService";

const readToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

const saveToken = (token) => {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* ignore */
  }
};

const clearToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
};

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Token irundha, user-ah verify panra varaikum loading
  const [loading, setLoading] = useState(() => Boolean(readToken()));

  useEffect(() => {
    if (!readToken()) return;
    let cancelled = false;

    fetchMe()
      .then((u) => {
        if (!cancelled) setUser(u);
      })
      .catch((err) => {
        // Token expire / invalid na mattum remove pannu
        if (err.response?.status === 401) clearToken();
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    saveToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (details) => {
    const data = await registerUser(details);
    saveToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    clearToken();
    setUser(null);
  };

  const saveProfile = async (details) => {
    const updated = await updateProfile(details);
    setUser(updated);
    return updated;
  };

  const value = {
    user,
    loading,
    isAdmin: user?.role === "admin",
    login,
    register,
    logout,
    saveProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}