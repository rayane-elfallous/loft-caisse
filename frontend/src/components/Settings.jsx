import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  Settings as SettingsIcon,
  ShieldCheck,
  Users,
  Calendar,
  ShoppingCart,
  DollarSign,
  Bell,
  Mail,
  Globe,
  Database,
  Key,
  Eye,
  EyeOff,
  Save,
  RefreshCw,
  Trash2,
  PlusCircle,
  Edit,
  CheckCircle,
  AlertCircle,
  Clock,
  User,
  CreditCard,
  FileText,
  FileSpreadsheet,
  Download,
  Upload,
  Wifi,
  WifiOff,
  Server,
  Database as DatabaseIcon,
  Lock,
  Unlock,
  Moon,
  Sun,
  Monitor,
  Smartphone,
  Tablet
} from 'lucide-react';
import styles from '../styles/DesignSystem.module.css';

const Settings = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);

  const [settings, setSettings] = useState({
    general: {
      businessName: 'Loft Work Lounge',
      timezone: 'Africa/Casablanca',
      currency: 'MAD',
      language: 'fr',
      theme: 'dark'
    },
    security: {
      passwordPolicy: 'strong',
      twoFactorAuth: true,
      sessionTimeout: 120,
      ipWhitelist: ['192.168.1.0/24'],
      backupEnabled: true
    },
    notifications: {
      emailAlerts: true,
      smsAlerts: false,
      pushNotifications: true,
      lowStockAlerts: true,
      paymentReminders: true
    },
    integrations: {
      smtpEnabled: true,
      smtpHost: 'smtp.gmail.com',
      smtpPort: 587,
      smtpSecure: true,
      apiEnabled: true,
      apiRateLimit: 1000
    }
  });

  const [formData, setFormData] = useState(settings);

  const tabs = [
    { id: 'general', label: 'Général', icon: SettingsIcon },
    { id: 'security', label: 'Sécurité', icon: ShieldCheck },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'integrations', label: 'Intégrations', icon: Globe },
    { id: 'backup', label: 'Sauvegarde', icon: DatabaseIcon },
    { id: 'maintenance', label: 'Maintenance', icon: RefreshCw }
  ];

  const handleSave = () => {
    setLoading(true);
    // Simuler un appel API
    setTimeout(() => {
      setSettings(formData);
      setLoading(false);
      toast.success('Paramètres enregistrés avec succès');
    }, 1000);
  };

  const handleReset = () => {
    setFormData(settings);
    toast.success('Paramètres réinitialisés');
  };

  const handleExportData = () => {
    toast.success('Exportation des données en cours...');
  };

  const handleImportData = () => {
    toast.success('Importation des données en cours...');
  };

  const handleBackup = () => {
    toast.success('Sauvegarde en cours...');
  };

  const handleSystemCheck = () => {
    toast.success('Vérification système en cours...');
  };

  const renderGeneralSettings = () => (
    <div className="space-y-6">
      <div className={`${styles.glassCard} p-6`}>
        <h3 className={`${styles.textH3} mb-4`}>Informations Générales</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={`${styles.textMuted} font-medium mb-2 block`}>Nom de l'entreprise</label>
            <input
              type="text"
              value={formData.general.businessName}
              onChange={(e) => setFormData({...formData, general: {...formData.general, businessName: e.target.value}})}
              className={`${styles.modernInput}`}
            />
          </div>
          <div>
            <label className={`${styles.textMuted} font-medium mb-2 block`}>Fuseau horaire</label>
            <select
              value={formData.general.timezone}
              onChange={(e) => setFormData({...formData, general: {...formData.general, timezone: e.target.value}})}
              className={`${styles.modernSelect}`}
            >
              <option value="Africa/Casablanca">Casablanca (GMT+1)</option>
              <option value="Europe/Paris">Paris (GMT+1)</option>
              <option value="UTC">UTC</option>
            </select>
          </div>
          <div>
            <label className={`${styles.textMuted} font-medium mb-2 block`}>Devise</label>
            <select
              value={formData.general.currency}
              onChange={(e) => setFormData({...formData, general: {...formData.general, currency: e.target.value}})}
              className={`${styles.modernSelect}`}
            >
              <option value="MAD">MAD - Dirham Marocain</option>
              <option value="EUR">EUR - Euro</option>
              <option value="USD">USD - Dollar Américain</option>
            </select>
          </div>
          <div>
            <label className={`${styles.textMuted} font-medium mb-2 block`}>Langue</label>
            <select
              value={formData.general.language}
              onChange={(e) => setFormData({...formData, general: {...formData.general, language: e.target.value}})}
              className={`${styles.modernSelect}`}
            >
              <option value="fr">Français</option>
              <option value="en">English</option>
              <option value="ar">العربية</option>
            </select>
          </div>
        </div>
      </div>

      <div className={`${styles.glassCard} p-6`}>
        <h3 className={`${styles.textH3} mb-4`}>Apparence</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className={`${styles.textMuted} font-medium mb-2 block`}>Thème</label>
            <div className="flex space-x-4">
              <button
                onClick={() => setFormData({...formData, general: {...formData.general, theme: 'light'}})}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg border ${
                  formData.general.theme === 'light' ? 'border-primary-500 bg-primary-500/10' : 'border-slate-600/30'
                }`}
              >
                <Sun className="h-5 w-5" />
                <span>Clair</span>
              </button>
              <button
                onClick={() => setFormData({...formData, general: {...formData.general, theme: 'dark'}})}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg border ${
                  formData.general.theme === 'dark' ? 'border-primary-500 bg-primary-500/10' : 'border-slate-600/30'
                }`}
              >
                <Moon className="h-5 w-5" />
                <span>Sombre</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSecuritySettings = () => (
    <div className="space-y-6">
      <div className={`${styles.glassCard} p-6`}>
        <h3 className={`${styles.textH3} mb-4`}>Sécurité du Compte</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className={`${styles.textMuted} font-medium`}>Authentification à deux facteurs</label>
              <p className={`${styles.textMuted}`}>Ajoute une couche de sécurité supplémentaire</p>
            </div>
            <button
              onClick={() => setFormData({...formData, security: {...formData.security, twoFactorAuth: !formData.security.twoFactorAuth}})}
              className={`px-6 py-2 rounded-lg font-medium transition-all duration-300 ${
                formData.security.twoFactorAuth
                  ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                  : 'bg-slate-700/50 text-slate-300 border border-slate-600/30'
              }`}
            >
              {formData.security.twoFactorAuth ? 'Activé' : 'Désactivé'}
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <label className={`${styles.textMuted} font-medium`}>Politique de mot de passe</label>
              <p className={`${styles.textMuted}`}>Niveau de complexité requis</p>
            </div>
            <select
              value={formData.security.passwordPolicy}
              onChange={(e) => setFormData({...formData, security: {...formData.security, passwordPolicy: e.target.value}})}
              className={`${styles.modernSelect} w-48`}
            >
              <option value="basic">Basique</option>
              <option value="medium">Moyen</option>
              <option value="strong">Fort</option>
            </select>
          </div>

          <div>
            <label className={`${styles.textMuted} font-medium mb-2 block`}>Durée de session (minutes)</label>
            <input
              type="number"
              value={formData.security.sessionTimeout}
              onChange={(e) => setFormData({...formData, security: {...formData.security, sessionTimeout: parseInt(e.target.value)}})}
              className={`${styles.modernInput}`}
              min="30"
              max="480"
            />
          </div>
        </div>
      </div>

      <div className={`${styles.glassCard} p-6`}>
        <h3 className={`${styles.textH3} mb-4`}>Sécurité du Système</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className={`${styles.textMuted} font-medium`}>Sauvegarde automatique</label>
              <p className={`${styles.textMuted}`}>Sauvegarde quotidienne des données</p>
            </div>
            <button
              onClick={() => setFormData({...formData, security: {...formData.security, backupEnabled: !formData.security.backupEnabled}})}
              className={`px-6 py-2 rounded-lg font-medium transition-all duration-300 ${
                formData.security.backupEnabled
                  ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                  : 'bg-slate-700/50 text-slate-300 border border-slate-600/30'
              }`}
            >
              {formData.security.backupEnabled ? 'Activé' : 'Désactivé'}
            </button>
          </div>
          
          <div>
            <label className={`${styles.textMuted} font-medium mb-2 block`}>Liste blanche IP</label>
            <div className="space-y-2">
              {formData.security.ipWhitelist.map((ip, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={ip}
                    onChange={(e) => {
                      const newWhitelist = [...formData.security.ipWhitelist];
                      newWhitelist[index] = e.target.value;
                      setFormData({...formData, security: {...formData.security, ipWhitelist: newWhitelist}});
                    }}
                    className={`${styles.modernInput}`}
                    placeholder="192.168.1.0/24"
                  />
                  <button
                    onClick={() => {
                      const newWhitelist = formData.security.ipWhitelist.filter((_, i) => i !== index);
                      setFormData({...formData, security: {...formData.security, ipWhitelist: newWhitelist}});
                    }}
                    className="p-2 text-red-400 hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button
                onClick={() => setFormData({...formData, security: {...formData.security, ipWhitelist: [...formData.security.ipWhitelist, '']}})}
                className={`${styles.gradientButton} px-4 py-2 text-sm font-medium`}
              >
                <PlusCircle className="h-4 w-4" />
                <span>Ajouter IP</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderNotificationsSettings = () => (
    <div className="space-y-6">
      <div className={`${styles.glassCard} p-6`}>
        <h3 className={`${styles.textH3} mb-4`}>Notifications par Email</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className={`${styles.textMuted} font-medium`}>Alertes par email</label>
              <p className={`${styles.textMuted}`}>Recevoir les notifications par email</p>
            </div>
            <button
              onClick={() => setFormData({...formData, notifications: {...formData.notifications, emailAlerts: !formData.notifications.emailAlerts}})}
              className={`px-6 py-2 rounded-lg font-medium transition-all duration-300 ${
                formData.notifications.emailAlerts
                  ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                  : 'bg-slate-700/50 text-slate-300 border border-slate-600/30'
              }`}
            >
              {formData.notifications.emailAlerts ? 'Activé' : 'Désactivé'}
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <label className={`${styles.textMuted} font-medium`}>Rappels de paiement</label>
              <p className={`${styles.textMuted}`}>Notifications pour les paiements en attente</p>
            </div>
            <button
              onClick={() => setFormData({...formData, notifications: {...formData.notifications, paymentReminders: !formData.notifications.paymentReminders}})}
              className={`px-6 py-2 rounded-lg font-medium transition-all duration-300 ${
                formData.notifications.paymentReminders
                  ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                  : 'bg-slate-700/50 text-slate-300 border border-slate-600/30'
              }`}
            >
              {formData.notifications.paymentReminders ? 'Activé' : 'Désactivé'}
            </button>
          </div>
        </div>
      </div>

      <div className={`${styles.glassCard} p-6`}>
        <h3 className={`${styles.textH3} mb-4`}>Notifications par SMS</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className={`${styles.textMuted} font-medium`}>Alertes SMS</label>
              <p className={`${styles.textMuted}`}>Recevoir les notifications par SMS</p>
            </div>
            <button
              onClick={() => setFormData({...formData, notifications: {...formData.notifications, smsAlerts: !formData.notifications.smsAlerts}})}
              className={`px-6 py-2 rounded-lg font-medium transition-all duration-300 ${
                formData.notifications.smsAlerts
                  ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                  : 'bg-slate-700/50 text-slate-300 border border-slate-600/30'
              }`}
            >
              {formData.notifications.smsAlerts ? 'Activé' : 'Désactivé'}
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <label className={`${styles.textMuted} font-medium`}>Alertes stock faible</label>
              <p className={`${styles.textMuted}`}>Notifications pour le réapprovisionnement</p>
            </div>
            <button
              onClick={() => setFormData({...formData, notifications: {...formData.notifications, lowStockAlerts: !formData.notifications.lowStockAlerts}})}
              className={`px-6 py-2 rounded-lg font-medium transition-all duration-300 ${
                formData.notifications.lowStockAlerts
                  ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                  : 'bg-slate-700/50 text-slate-300 border border-slate-600/30'
              }`}
            >
              {formData.notifications.lowStockAlerts ? 'Activé' : 'Désactivé'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderIntegrationsSettings = () => (
    <div className="space-y-6">
      <div className={`${styles.glassCard} p-6`}>
        <h3 className={`${styles.textH3} mb-4`}>Configuration SMTP</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-center justify-between">
            <div>
              <label className={`${styles.textMuted} font-medium`}>SMTP Activé</label>
              <p className={`${styles.textMuted}`}>Pour les notifications par email</p>
            </div>
            <button
              onClick={() => setFormData({...formData, integrations: {...formData.integrations, smtpEnabled: !formData.integrations.smtpEnabled}})}
              className={`px-6 py-2 rounded-lg font-medium transition-all duration-300 ${
                formData.integrations.smtpEnabled
                  ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                  : 'bg-slate-700/50 text-slate-300 border border-slate-600/30'
              }`}
            >
              {formData.integrations.smtpEnabled ? 'Activé' : 'Désactivé'}
            </button>
          </div>
          
          <div>
            <label className={`${styles.textMuted} font-medium mb-2 block`}>Hôte SMTP</label>
            <input
              type="text"
              value={formData.integrations.smtpHost}
              onChange={(e) => setFormData({...formData, integrations: {...formData.integrations, smtpHost: e.target.value}})}
              className={`${styles.modernInput}`}
              placeholder="smtp.gmail.com"
            />
          </div>
          
          <div>
            <label className={`${styles.textMuted} font-medium mb-2 block`}>Port SMTP</label>
            <input
              type="number"
              value={formData.integrations.smtpPort}
              onChange={(e) => setFormData({...formData, integrations: {...formData.integrations, smtpPort: parseInt(e.target.value)}})}
              className={`${styles.modernInput}`}
              placeholder="587"
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <label className={`${styles.textMuted} font-medium`}>Connexion sécurisée</label>
              <p className={`${styles.textMuted}`}>Utiliser TLS/SSL</p>
            </div>
            <button
              onClick={() => setFormData({...formData, integrations: {...formData.integrations, smtpSecure: !formData.integrations.smtpSecure}})}
              className={`px-6 py-2 rounded-lg font-medium transition-all duration-300 ${
                formData.integrations.smtpSecure
                  ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                  : 'bg-slate-700/50 text-slate-300 border border-slate-600/30'
              }`}
            >
              {formData.integrations.smtpSecure ? 'Activé' : 'Désactivé'}
            </button>
          </div>
        </div>
      </div>

      <div className={`${styles.glassCard} p-6`}>
        <h3 className={`${styles.textH3} mb-4`}>API et Intégrations</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className={`${styles.textMuted} font-medium`}>API Activée</label>
              <p className={`${styles.textMuted}`}>Accès aux endpoints API</p>
            </div>
            <button
              onClick={() => setFormData({...formData, integrations: {...formData.integrations, apiEnabled: !formData.integrations.apiEnabled}})}
              className={`px-6 py-2 rounded-lg font-medium transition-all duration-300 ${
                formData.integrations.apiEnabled
                  ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                  : 'bg-slate-700/50 text-slate-300 border border-slate-600/30'
              }`}
            >
              {formData.integrations.apiEnabled ? 'Activé' : 'Désactivé'}
            </button>
          </div>
          
          <div>
            <label className={`${styles.textMuted} font-medium mb-2 block`}>Limite de taux API (requêtes/minute)</label>
            <input
              type="number"
              value={formData.integrations.apiRateLimit}
              onChange={(e) => setFormData({...formData, integrations: {...formData.integrations, apiRateLimit: parseInt(e.target.value)}})}
              className={`${styles.modernInput}`}
              min="100"
              max="10000"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderBackupSettings = () => (
    <div className="space-y-6">
      <div className={`${styles.glassCard} p-6`}>
        <h3 className={`${styles.textH3} mb-4`}>Sauvegarde des Données</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <button
              onClick={handleExportData}
              className={`${styles.gradientButton} w-full py-3 font-semibold`}
            >
              <Download className="h-5 w-5" />
              <span>Exporter les Données</span>
            </button>
            
            <button
              onClick={handleImportData}
              className={`${styles.gradientButton} w-full py-3 font-semibold`}
            >
              <Upload className="h-5 w-5" />
              <span>Importer les Données</span>
            </button>
            
            <button
              onClick={handleBackup}
              className={`${styles.gradientButton} w-full py-3 font-semibold`}
            >
              <DatabaseIcon className="h-5 w-5" />
              <span>Sauvegarde Manuel</span>
            </button>
          </div>
          
          <div className="space-y-4">
            <div className={`${styles.glassCard} p-4`}>
              <h4 className={`${styles.textH3} mb-2`}>Dernière Sauvegarde</h4>
              <p className={`${styles.textMuted}`}>2024-01-08 à 23:00</p>
            </div>
            
            <div className={`${styles.glassCard} p-4`}>
              <h4 className={`${styles.textH3} mb-2`}>Prochaine Sauvegarde</h4>
              <p className={`${styles.textMuted}`}>2024-01-09 à 23:00</p>
            </div>
            
            <div className={`${styles.glassCard} p-4`}>
              <h4 className={`${styles.textH3} mb-2`}>Taille de la Base</h4>
              <p className={`${styles.textMuted}`}>15.2 MB</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderMaintenanceSettings = () => (
    <div className="space-y-6">
      <div className={`${styles.glassCard} p-6`}>
        <h3 className={`${styles.textH3} mb-4`}>Maintenance Système</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <button
              onClick={handleSystemCheck}
              className={`${styles.gradientButton} w-full py-3 font-semibold`}
            >
              <RefreshCw className="h-5 w-5" />
              <span>Vérification Système</span>
            </button>
            
            <button
              className={`${styles.gradientButton} w-full py-3 font-semibold`}
            >
              <Server className="h-5 w-5" />
              <span>Nettoyage Base</span>
            </button>
            
            <button
              className={`${styles.gradientButton} w-full py-3 font-semibold`}
            >
              <Lock className="h-5 w-5" />
              <span>Sécurité Système</span>
            </button>
          </div>
          
          <div className="space-y-4">
            <div className={`${styles.glassCard} p-4`}>
              <h4 className={`${styles.textH3} mb-2`}>État du Système</h4>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-400" />
                <span className="text-green-400 font-medium">Opérationnel</span>
              </div>
            </div>
            
            <div className={`${styles.glassCard} p-4`}>
              <h4 className={`${styles.textH3} mb-2`}>Performance</h4>
              <div className="flex items-center space-x-2">
                <Wifi className="h-5 w-5 text-green-400" />
                <span className="text-green-400 font-medium">Optimale</span>
              </div>
            </div>
            
            <div className={`${styles.glassCard} p-4`}>
              <h4 className={`${styles.textH3} mb-2`}>Mises à Jour</h4>
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-yellow-400" />
                <span className="text-yellow-400 font-medium">Vérifier</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general': return renderGeneralSettings();
      case 'security': return renderSecuritySettings();
      case 'notifications': return renderNotificationsSettings();
      case 'integrations': return renderIntegrationsSettings();
      case 'backup': return renderBackupSettings();
      case 'maintenance': return renderMaintenanceSettings();
      default: return renderGeneralSettings();
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className={`${styles.glassCard} p-8`}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className={`${styles.textH1} mb-2`}>Paramètres Système</h1>
            <p className={`${styles.textBody}`}>
              Configurez et personnalisez votre application de gestion de coworking
            </p>
          </div>
          <div className="flex space-x-4">
            <button
              onClick={handleReset}
              className="px-6 py-3 bg-slate-700/50 text-slate-300 rounded-lg hover:bg-slate-600/50 transition-colors"
            >
              <RefreshCw className="h-5 w-5" />
              <span>Réinitialiser</span>
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className={`${styles.gradientButton} px-6 py-3 font-semibold`}
            >
              <Save className="h-5 w-5" />
              <span>{loading ? 'Enregistrement...' : 'Enregistrer'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className={`${styles.glassCard} p-6`}>
        <div className="flex flex-wrap gap-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-primary-500 to-text-accent text-white shadow-lg'
                  : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
              }`}
            >
              <tab.icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className={`${styles.glassCard} p-6`}>
        {renderTabContent()}
      </div>

      {/* Quick Actions */}
      <div className={`${styles.glassCard} p-6`}>
        <h3 className={`${styles.textH3} mb-4`}>Actions Rapides</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group">
            <div className="h-12 w-12 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl flex items-center justify-center group-hover:from-green-500/40 group-hover:to-emerald-500/40 transition-colors">
              <CheckCircle className="h-6 w-6 text-green-400" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white">Vérification Système</p>
              <p className={`${styles.textMuted}`}>État complet du système</p>
            </div>
          </button>

          <button className="flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group">
            <div className="h-12 w-12 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center group-hover:from-blue-500/40 group-hover:to-cyan-500/40 transition-colors">
              <ShieldCheck className="h-6 w-6 text-blue-400" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white">Sécurité</p>
              <p className={`${styles.textMuted}`}>Audit et renforcement</p>
            </div>
          </button>

          <button className="flex items-center space-x-4 p-4 bg-slate-800/50 rounded-lg border border-slate-600/30 hover:bg-slate-800/70 transition-all duration-300 group">
            <div className="h-12 w-12 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl flex items-center justify-center group-hover:from-purple-500/40 group-hover:to-pink-500/40 transition-colors">
              <DatabaseIcon className="h-6 w-6 text-purple-400" />
            </div>
            <div className="text-left flex-1">
              <p className="font-medium text-white">Sauvegarde</p>
              <p className={`${styles.textMuted}`}>Backup et restauration</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;