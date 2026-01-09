import { useState, useEffect, useContext } from 'react';
import { authAPI } from '../services/api';

const AuthContext = React.createContext();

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
    setLoading(true);
    setError(null);
    
    try {
      const result = await authAPI.login(email, password);
      
      if (result.success) {
        setUser(result.user);
        return { success: true };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Erreur de connexion';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    authAPI.logout();
    setUser(null);
    setError(null);
  };

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    
    if (token) {
      try {
        const result = await authAPI.me();
        setUser(result.user);
      } catch (error) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
      }
    }
    setLoading(false);
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const result = await authAPI.changePassword(currentPassword, newPassword);
      return { success: true, message: result.message };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Erreur lors de la modification du mot de passe';
      return { success: false, error: errorMessage };
    }
  };

  const value = {
    user,
    loading,
    error,
    login,
    logout,
    checkAuth,
    changePassword,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personnalisé pour l'authentification
export const useAuthState = () => {
  const { user, loading, error, isAuthenticated } = useAuth();
  
  return {
    user,
    loading,
    error,
    isAuthenticated,
    isAdmin: user?.role === 'admin',
    isStaff: user?.role === 'staff' || user?.role === 'admin'
  };
};

// Hook pour la protection des routes
export const useRequireAuth = (requiredRole = null) => {
  const { user, loading, isAuthenticated } = useAuth();
  
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      // Rediriger vers login si non authentifié
      window.location.href = '/login';
    } else if (!loading && requiredRole && user?.role !== requiredRole && !(requiredRole === 'staff' && ['admin', 'staff'].includes(user?.role))) {
      // Rediriger si rôle insuffisant
      window.location.href = '/dashboard';
    }
  }, [loading, isAuthenticated, user, requiredRole]);

  return { user, loading, hasRequiredRole: !requiredRole || user?.role === requiredRole || (requiredRole === 'staff' && ['admin', 'staff'].includes(user?.role)) };
};

export default AuthContext;