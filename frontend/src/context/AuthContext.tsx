import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import * as authService from "../api/auth-service";
import { TOKEN_KEY, getErrorStatus } from "../api/client";
import type { User } from "../types/user";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Token varsa açılışta /auth/me sorulacak; o bitene kadar loading true
  const [loading, setLoading] = useState(() => localStorage.getItem(TOKEN_KEY) !== null);

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    authService
      .getCurrentUser()
      .then((me) => setUser(me))
      .catch((err) => {
        // 401: token geçersiz ya da süresi dolmuş → sil
        if (getErrorStatus(err) === 401) localStorage.removeItem(TOKEN_KEY);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const { token, user: girisYapan } = await authService.login(email, password);
    localStorage.setItem(TOKEN_KEY, token);
    setUser(girisYapan);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (value === null) throw new Error("AuthProvider bulunamadı");
  return value;
}
