import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { auth } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    auth.me().then((u) => {
      if (alive) {
        setUser(u);
        setLoading(false);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const login = useCallback(async (creds) => setUser(await auth.login(creds)), []);
  const register = useCallback(async (payload) => setUser(await auth.register(payload)), []);
  const demo = useCallback(async () => setUser(await auth.demo()), []);
  const updateProfile = useCallback(async (patch) => setUser(await auth.updateProfile(patch)), []);
  const logout = useCallback(async () => {
    await auth.logout();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, demo, updateProfile, logout }),
    [user, loading, login, register, demo, updateProfile, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
