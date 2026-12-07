import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, adminKey } from '../api/client.js';

const AdminAuthContext = createContext(null);

/**
 * Holds the admin key and whether it currently works. The key is a shared
 * secret checked by the server on every admin request — there are no user
 * accounts, which is deliberate for a single-author blog.
 */
export function AdminAuthProvider({ children }) {
  const [key, setKey] = useState(() => adminKey.get());
  const [status, setStatus] = useState('checking'); // checking | in | out
  const [summary, setSummary] = useState(null);

  // Validate whatever key we have on mount.
  useEffect(() => {
    let alive = true;
    if (!key) {
      setStatus('out');
      return () => {};
    }
    api.admin
      .verify(key)
      .then((data) => {
        if (!alive) return;
        setSummary(data);
        setStatus('in');
      })
      .catch(() => alive && setStatus('out'))
      .finally(() => {});
    return () => {
      alive = false;
    };
  }, [key]);

  const login = useCallback(async (candidate) => {
    const data = await api.admin.verify(candidate); // throws on a bad key
    adminKey.set(candidate);
    setKey(candidate);
    setSummary(data);
    setStatus('in');
    return data;
  }, []);

  const logout = useCallback(() => {
    adminKey.clear();
    setKey('');
    setSummary(null);
    setStatus('out');
  }, []);

  const value = useMemo(
    () => ({ key, status, summary, login, logout, refresh: () => setKey((k) => k) }),
    [key, status, summary, login, logout]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside <AdminAuthProvider>');
  return ctx;
}
