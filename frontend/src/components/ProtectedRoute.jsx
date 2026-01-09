import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Si pas de token, rediriger vers login
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Si token mais pas d'utilisateur, rediriger vers login
  if (!user || !user.id) {
    localStorage.removeItem('token');
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;