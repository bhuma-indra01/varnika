import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { db } from '@/api/db';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authChecked, setChecked] = useState(false);
  const checkUserAuth = useCallback(async () => {
    setUser(await db.auth.me().catch(() => null));
    setChecked(true);
  }, []);
  useEffect(() => { checkUserAuth(); }, [checkUserAuth]);
  const logout = () => { db.auth.logout(); window.location.assign('/'); };
  const value = {
    user, authChecked, checkUserAuth, logout, isAuthenticated: !!user,
    isLoadingAuth: !authChecked, isLoadingPublicSettings: false, authError: null,
    navigateToLogin: () => db.auth.redirectToLogin(),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
