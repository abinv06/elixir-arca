import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [userToken, setUserToken] = useState(() => localStorage.getItem('ea_user_token') || '');
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ea_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem('ea_admin_token') || '');
  const [admin, setAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem('ea_admin');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    if (userToken) {
      api
        .getProfile(userToken)
        .then((res) => {
          setUser(res.user);
          localStorage.setItem('ea_user', JSON.stringify(res.user));
        })
        .catch(() => {
          logoutUser();
        });
    }
  }, [userToken]);

  const loginUser = (token, userData) => {
    setUserToken(token);
    setUser(userData);
    localStorage.setItem('ea_user_token', token);
    localStorage.setItem('ea_user', JSON.stringify(userData));
    setAuthModalOpen(false);
  };

  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem('ea_user', JSON.stringify(userData));
  };

  const logoutUser = () => {
    setUserToken('');
    setUser(null);
    localStorage.removeItem('ea_user_token');
    localStorage.removeItem('ea_user');
  };

  const loginAdmin = (token, adminData) => {
    setAdminToken(token);
    setAdmin(adminData);
    localStorage.setItem('ea_admin_token', token);
    localStorage.setItem('ea_admin', JSON.stringify(adminData));
  };

  const logoutAdmin = () => {
    setAdminToken('');
    setAdmin(null);
    localStorage.removeItem('ea_admin_token');
    localStorage.removeItem('ea_admin');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userToken,
        isAuthenticated: Boolean(userToken && user),
        loginUser,
        updateUser,
        logoutUser,
        authModalOpen,
        setAuthModalOpen,
        admin,
        adminToken,
        isAdminAuthenticated: Boolean(adminToken && admin),
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
