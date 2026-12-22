import { createContext, useContext, useState } from "react";
import { loadDb, updateDb } from "../db/storage";

const AuthContext = createContext(null);

export const AuthProvider=({ children })=> {
  const [user, setUser] = useState(() => loadDb().session);

  const signup = (email, password, name) => {
    const db = readDb();
    const cleanEmail = email.trim().toLowerCase();

    const exists = db.users.some((u) => u.email === cleanEmail);
    if (exists) {
        return { ok: false, error: "An account with this email already exists." };
    }

    const newUser = {
        userId: crypto.randomUUID(),
        name: name.trim(),
        email: cleanEmail,
        password,
        createdAt: new Date().toISOString(),
    };

    const session = {
        userId: newUser.userId,
        name: newUser.name,
        email: newUser.email,
    };

    writeDb({
        ...db,
        users: [...db.users, newUser],
        session,
    });

    setUser(session);
    return { ok: true };
    };

  const login = (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    const db = loadDb();

    const found = db.users.find(
      (u) => u.email === cleanEmail && u.password === password
    );

    if (!found) {
      return { ok: false, error: "Invalid email or password." };
    }

    const session = { userId: found.id, email: found.email };

    updateDb((current) => ({
      ...current,
      session,
    }));

    setUser(session);
    return { ok: true };
  };

  const logout = () => {
    updateDb((current) => ({
      ...current,
      session: null,
    }));
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        signup,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth=()=> {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}