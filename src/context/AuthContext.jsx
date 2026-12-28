import { createContext, useContext,useEffect, useState } from "react";
import { loadSession, saveSession } from "../db/storage";
import { getUserByEmail, createUser } from "../api/db";

const AuthContext = createContext(null);

const toSession = (user) => ({
  id: user.id,
  name: user.name || "",
  email: user.email,
  loggedInAt: new Date().toISOString(),
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => loadSession());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "fb_session") {
        setUser(loadSession());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const login = async ({ email, password }) => {
    setLoading(true);
    try {
      const existing = await getUserByEmail(email);
      if (!existing || existing.password !== password) {
        throw new Error("Invalid email or password");
      }

      const session = toSession(existing);
      saveSession(session);
      setUser(session);
      return session;
    } finally {
      setLoading(false);
    }
  };

  const signup = async ({ name, email, password }) => {
    setLoading(true);
    try {
      const existing = await getUserByEmail(email);
      if (existing) {
        throw new Error("An account with this email already exists");
      }

      const created = await createUser({ name, email, password });
      const session = toSession(created);
      saveSession(session);
      setUser(session);
      return session;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    saveSession(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user?.id),
        loading,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};