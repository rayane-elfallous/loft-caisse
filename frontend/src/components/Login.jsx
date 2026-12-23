import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  BarChart3,
  User,
  Lock,
  Mail,
  Eye,
  EyeOff,
  Calendar,
  Users,
  ShoppingCart,
  TrendingUp,
  Settings,
  Zap,
  Clock,
  MapPin
} from 'lucide-react';
import styles from '../styles/DesignSystem.module.css';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    // login affiche lui-même le message de réussite ou d'erreur
    const result = await login(formData.email, formData.password);
    setIsLoading(false);
    if (result.success) navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-background-primary px-4 py-8 flex items-center justify-center">
      
      <div className="relative z-10 w-full max-w-4xl">
        {/* Header */}
        <div className={`${styles.glassCard} p-6 mb-8`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <img src="/loft-logo.png" alt="" className="h-14 w-auto" />
              <div>
                <h1 className={`${styles.textH1} text-white mb-0`}>Loft Work Lounge</h1>
                <p className="text-white/80 text-sm">Espace de coworking professionnel</p>
              </div>
            </div>
            
            <div className="hidden lg:flex items-center space-x-6 text-white">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4" />
                <span className="text-sm">9h - 23h</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4" />
                <span className="text-sm">Fès, Maroc</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Login Form */}
          <div className={`${styles.glassCard} p-8`}>
            <div className="text-center mb-8">
              <h2 className={`${styles.textH2} text-white mb-2`}>Espace Staff</h2>
              <p className={`${styles.textBody} text-white/80`}>
                Connectez-vous pour accéder au tableau de bord de gestion
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className={`${styles.textMuted} font-medium mb-2 block`}>Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={`${styles.modernInput} pl-10`}
                    placeholder="votre@email.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label className={`${styles.textMuted} font-medium mb-2 block`}>Mot de passe</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className={`${styles.modernInput} pl-10 pr-10`}
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className={`${styles.gradientButton} w-full py-3 font-semibold text-lg`}
              >
                {isLoading ? (
                  <>
                    <div className={`${styles.spinner} mr-3`} />
                    <span>Connexion...</span>
                  </>
                ) : (
                  <>
                    <Zap className="h-5 w-5" />
                    <span>Se Connecter</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className={`${styles.textMuted}`}>
                Accès réservé au personnel autorisé
              </p>
            </div>
          </div>

          {/* Features Preview */}
          <div className={`${styles.glassCard} p-8`}>
            <h3 className={`${styles.textH3} text-white mb-6`}>Dans la caisse</h3>
            
            <div className="space-y-6">
              {/* Dashboard Overview */}
              <div className="flex items-center space-x-4 p-4 bg-white/5 backdrop-blur-md rounded-lg">
                <div className="h-12 w-12 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-blue-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-white">Tableau de bord</h4>
                  <p className="text-white/70 text-sm">Encaissements du jour, dernières ventes, alertes de stock</p>
                </div>
              </div>

              {/* Clients Management */}
              <div className="flex items-center space-x-4 p-4 bg-white/5 backdrop-blur-md rounded-lg">
                <div className="h-12 w-12 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl flex items-center justify-center">
                  <Users className="h-6 w-6 text-green-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-white">Gestion Clients</h4>
                  <p className="text-white/70 text-sm">Coordonnées, visites et dépenses</p>
                </div>
              </div>

              {/* Sessions Management */}
              <div className="flex items-center space-x-4 p-4 bg-white/5 backdrop-blur-md rounded-lg">
                <div className="h-12 w-12 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-purple-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-white">Gestion Sessions</h4>
                  <p className="text-white/70 text-sm">Chronomètre, pause et encaissement</p>
                </div>
              </div>

              {/* Products & Sales */}
              <div className="flex items-center space-x-4 p-4 bg-white/5 backdrop-blur-md rounded-lg">
                <div className="h-12 w-12 bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-xl flex items-center justify-center">
                  <ShoppingCart className="h-6 w-6 text-orange-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-white">Produits & Ventes</h4>
                  <p className="text-white/70 text-sm">Carte, prix, stock et vente au comptoir</p>
                </div>
              </div>

              {/* Statistics */}
              <div className="flex items-center space-x-4 p-4 bg-white/5 backdrop-blur-md rounded-lg">
                <div className="h-12 w-12 bg-gradient-to-r from-teal-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center">
                  <BarChart3 className="h-6 w-6 text-teal-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-white">Statistiques</h4>
                  <p className="text-white/70 text-sm">Par jour, par heure, export pour Excel</p>
                </div>
              </div>

              {/* Settings */}
              <div className="flex items-center space-x-4 p-4 bg-white/5 backdrop-blur-md rounded-lg">
                <div className="h-12 w-12 bg-gradient-to-r from-gray-500/20 to-slate-500/20 rounded-xl flex items-center justify-center">
                  <Settings className="h-6 w-6 text-gray-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-white">Paramètres</h4>
                  <p className="text-white/70 text-sm">Compte et mot de passe</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-white/60 text-sm">
            © {new Date().getFullYear()} Loft Work Lounge. Système de gestion POS - Coworking & Coffee Shop
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;