import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Clients from './components/Clients';
import Sessions from './components/Sessions';
import Products from './components/Products';
import Statistics from './components/Statistics';
import Settings from './components/Settings';
import PublicHome from './components/PublicHome';
import POS from './components/POS';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import TabletNavigation from './components/TabletNavigation';
import styles from './styles/DesignSystem.module.css';

// Composant Layout avec navigation tablette
const Layout = ({ children }) => {
  const { isAuthenticated } = useAuth();
  
  return (
    <div className="pt-14 pb-20 lg:pt-0 lg:pb-0 lg:pl-60">
      <main className={`${styles.container} mx-auto`}>{children}</main>
      {isAuthenticated && <TabletNavigation />}
    </div>
  );
};

// Composant de protection de route
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null; // vérification du token en cours
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen">
          <Routes>
            {/* Espace Public */}
            <Route path="/" element={<PublicHome />} />
            <Route path="/home" element={<PublicHome />} />
            
            {/* Espace Staff/Admin */}
            <Route path="/login" element={<Login />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route
              path="/pos"
              element={
                <ProtectedRoute>
                  <Layout>
                    <CartProvider>
                      <POS />
                    </CartProvider>
                  </Layout>
                </ProtectedRoute>
              }
            />
            <Route 
              path="/clients" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <Clients />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/sessions" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <Sessions />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/products" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <Products />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/statistics" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <Statistics />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/settings" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <Settings />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            
            {/* Redirection par défaut */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
          
          {/* Notifications */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#183020',
                color: '#FAF7F0',
                border: '1px solid rgba(201, 169, 98, 0.4)',
                borderRadius: '8px',
              },
              success: {
                iconTheme: {
                  primary: '#7CC08D',
                  secondary: '#0D1F16',
                },
              },
              error: {
                iconTheme: {
                  primary: '#EB8A7C',
                  secondary: '#0D1F16',
                },
              },
            }}
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;