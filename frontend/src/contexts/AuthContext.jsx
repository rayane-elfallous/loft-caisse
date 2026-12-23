import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const login = async (email, password) => {
    setError(null);
    
    try {
      const { data: result } = await api.post('/auth/login', { email, password });
      
      if (result.success) {
        setUser(result.user);
        localStorage.setItem('token', result.token);
        localStorage.setItem('user', JSON.stringify(result.user));
        toast.success('Connexion réussie !');
        return { success: true };
      } else {
        setError(result.error);
        toast.error(result.error || 'Email ou mot de passe incorrect');
        return { success: false, error: result.error };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Erreur de connexion';
      setError(errorMessage);
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const logout = () => {
    // Le token part avec la requête avant d'être effacé
    api.post('/auth/logout').catch(() => {});
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setError(null);
    toast.success('Déconnexion réussie');
  };

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    
    if (token) {
      try {
        const { data: result } = await api.get('/auth/me');
        setUser(result.user);
      } catch (error) {
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
        } else {
          // Serveur injoignable : on garde le caissier connecté
          setUser(JSON.parse(localStorage.getItem('user') || 'null'));
        }
      }
    }
    setLoading(false);
  };

  // Rester connecté après un rechargement de la page
  useEffect(() => {
    checkAuth();
  }, []);

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const { data: result } = await api.post('/auth/change-password', {
        currentPassword,
        newPassword
      });
      toast.success('Mot de passe modifié avec succès');
      return { success: true, message: result.message };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Erreur lors de la modification du mot de passe';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const clearError = () => {
    setError(null);
  };

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isStaff: user?.role === 'staff' || user?.role === 'admin',
    login,
    logout,
    checkAuth,
    changePassword,
    clearError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook utilitaire pour vérifier les permissions
export const usePermissions = () => {
  const { user, isAuthenticated } = useAuth();

  const hasPermission = (requiredRole) => {
    if (!isAuthenticated || !user) return false;
    
    if (requiredRole === 'admin') {
      return user.role === 'admin';
    }
    
    if (requiredRole === 'staff') {
      return ['admin', 'staff'].includes(user.role);
    }
    
    return true;
  };

  const canManageUsers = () => hasPermission('admin');
  const canManageProducts = () => hasPermission('staff');
  const canManageSessions = () => hasPermission('staff');
  const canAccessSales = () => hasPermission('staff');
  const canViewReports = () => hasPermission('staff');

  return {
    hasPermission,
    canManageUsers,
    canManageProducts,
    canManageSessions,
    canAccessSales,
    canViewReports
  };
};

export default AuthContext;