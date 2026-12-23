// Gestionnaire hors-ligne pour l'application POS
// Adapté pour une utilisation en mode tablette et desktop

class OfflineManager {
  constructor() {
    this.isOnline = navigator.onLine;
    this.offlineQueue = [];
    this.init();
  }

  init() {
    // Écouter les changements de connexion
    window.addEventListener('online', () => this.handleOnline());
    window.addEventListener('offline', () => this.handleOffline());
    
    // Enregistrer le Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('Service Worker enregistré:', registration.scope);
          this.serviceWorker = registration.active;
        })
        .catch((error) => {
          console.error('Erreur Service Worker:', error);
        });
    }

    // Charger les données en cache
    this.loadCachedData();
  }

  handleOnline() {
    this.isOnline = true;
    console.log('Connexion internet rétablie');
    
    // Synchroniser les données en attente
    this.syncOfflineData();
    
    // Notifier l'application
    this.notifyConnectionStatus(true);
  }

  handleOffline() {
    this.isOnline = false;
    console.log('Mode hors-ligne activé');
    
    // Notifier l'application
    this.notifyConnectionStatus(false);
  }

  async syncOfflineData() {
    if (!this.isOnline) return;

    try {
      // Synchroniser les opérations en attente
      const operations = await this.getOfflineOperations();
      
      for (const operation of operations) {
        try {
          await this.sendOperation(operation);
          await this.removeOfflineOperation(operation.id);
        } catch (error) {
          console.error('Erreur lors de la synchronisation:', error);
        }
      }
    } catch (error) {
      console.error('Erreur de synchronisation générale:', error);
    }
  }

  async sendOperation(operation) {
    const response = await fetch('/api/sync', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(operation),
    });

    if (!response.ok) {
      throw new Error('Échec de la synchronisation');
    }

    return response.json();
  }

  async queueOfflineOperation(operation) {
    const operationWithId = {
      ...operation,
      id: this.generateId(),
      timestamp: Date.now(),
      type: operation.type || 'unknown'
    };

    const operations = await this.getOfflineOperations();
    operations.push(operationWithId);
    
    await this.setOfflineOperations(operations);
    return operationWithId;
  }

  async getOfflineOperations() {
    try {
      const data = localStorage.getItem('offline_operations');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Erreur lors de la récupération des opérations:', error);
      return [];
    }
  }

  async setOfflineOperations(operations) {
    try {
      localStorage.setItem('offline_operations', JSON.stringify(operations));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des opérations:', error);
    }
  }

  async removeOfflineOperation(id) {
    const operations = await this.getOfflineOperations();
    const filteredOperations = operations.filter(op => op.id !== id);
    await this.setOfflineOperations(filteredOperations);
  }

  async cacheData(key, data) {
    try {
      localStorage.setItem(`cached_${key}`, JSON.stringify({
        data,
        timestamp: Date.now(),
        expires: Date.now() + (24 * 60 * 60 * 1000) // 24h
      }));
    } catch (error) {
      console.error('Erreur lors de la mise en cache:', error);
    }
  }

  async getCachedData(key) {
    try {
      const cached = localStorage.getItem(`cached_${key}`);
      if (!cached) return null;

      const parsed = JSON.parse(cached);
      
      // Vérifier l'expiration
      if (Date.now() > parsed.expires) {
        localStorage.removeItem(`cached_${key}`);
        return null;
      }

      return parsed.data;
    } catch (error) {
      console.error('Erreur lors de la récupération du cache:', error);
      return null;
    }
  }

  async loadCachedData() {
    try {
      // Charger les données critiques en cache
      const criticalData = [
        'clients',
        'products',
        'sessions',
        'settings'
      ];

      for (const key of criticalData) {
        const data = await this.getCachedData(key);
        if (data) {
          this.notifyCachedData(key, data);
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données en cache:', error);
    }
  }

  notifyConnectionStatus(isOnline) {
    // Émettre un événement personnalisé
    window.dispatchEvent(new CustomEvent('connectionStatusChange', {
      detail: { isOnline }
    }));
  }

  notifyCachedData(key, data) {
    // Émettre un événement pour les données en cache
    window.dispatchEvent(new CustomEvent('cachedDataLoaded', {
      detail: { key, data }
    }));
  }

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Méthodes pour le mode tablette
  getTabletOptimizedUI() {
    return {
      buttonSize: '44px', // Minimum pour le toucher
      spacing: '16px',    // Espacement généreux
      fontSize: '16px',   // Taille de texte lisible
      touchTarget: '48px' // Zone de toucher minimum
    };
  }

  isTabletMode() {
    return window.innerWidth <= 1024 && window.innerWidth > 768;
  }

  isMobileMode() {
    return window.innerWidth <= 768;
  }

  // Gestion des horaires d'ouverture
  isOpenNow() {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    
    // Heures d'ouverture: 9h-23h
    const openTime = 9 * 60; // 9h en minutes
    const closeTime = 23 * 60; // 23h en minutes
    const currentTime = currentHour * 60 + currentMinute;
    
    return currentTime >= openTime && currentTime < closeTime;
  }

  getOpeningStatus() {
    const isOpen = this.isOpenNow();
    const now = new Date();
    const currentHour = now.getHours();
    
    if (isOpen) {
      return {
        status: 'open',
        message: `Ouvert - ${currentHour}h${now.getMinutes().toString().padStart(2, '0')}`,
        color: '#28A745'
      };
    } else {
      return {
        status: 'closed',
        message: 'Fermé',
        color: '#DC3545'
      };
    }
  }

  // Gestion des mises à jour toutes les 1 minute
  startAutoRefresh(callback, interval = 60000) {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }

    this.refreshInterval = setInterval(() => {
      if (this.isOnline && this.isOpenNow()) {
        callback();
      }
    }, interval);

    return () => clearInterval(this.refreshInterval);
  }

  // Export Excel hors-ligne
  async exportToExcel(data, filename = 'export') {
    try {
      // Vérifier si xlsx.js est disponible
      if (typeof XLSX === 'undefined') {
        throw new Error('xlsx.js non chargé');
      }

      // Créer le workbook
      const workbook = XLSX.utils.book_new();
      
      // Créer les feuilles pour chaque type de données
      Object.keys(data).forEach(sheetName => {
        const worksheet = XLSX.utils.json_to_sheet(data[sheetName]);
        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
      });

      // Générer le fichier
      const excelBuffer = XLSX.write(workbook, { 
        bookType: 'xlsx', 
        type: 'array' 
      });

      // Télécharger le fichier
      this.downloadExcelFile(excelBuffer, `${filename}_${new Date().toISOString().slice(0, 10)}.xlsx`);
      
      return true;
    } catch (error) {
      console.error('Erreur export Excel:', error);
      return false;
    }
  }

  downloadExcelFile(buffer, filename) {
    const blob = new Blob([buffer], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

// Exporter une instance unique
export const offlineManager = new OfflineManager();
export default OfflineManager;