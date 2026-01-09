// Service Worker pour le cache hors-ligne
// Adapté pour une application POS coworking + coffee shop

const CACHE_NAME = 'loft-work-lounge-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/manifest.json',
  // Pages essentielles
  '/login',
  '/dashboard',
  '/clients',
  '/sessions',
  '/products',
  '/statistics',
  '/settings',
  // Images statiques
  '/logo.png',
  '/favicon.ico',
  // Polices
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap',
  // Bibliothèques externes
  'https://unpkg.com/lucide-react@latest',
];

// Installation du Service Worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(urlsToCache);
      })
  );
});

// Stratégie de cache réseau avec fallback
self.addEventListener('fetch', (event) => {
  // Ne pas intercepter les requêtes POST (pour les API)
  if (event.request.method === 'POST') {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Retourne le cache si disponible
        if (response) {
          return response;
        }

        // Sinon, essaie le réseau
        return fetch(event.request).then(
          (networkResponse) => {
            // Si la requête réussit, la mettre en cache
            if (networkResponse && networkResponse.status === 200) {
              const responseClone = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(event.request, responseClone);
              });
            }
            return networkResponse;
          }
        ).catch(() => {
          // Mode hors-ligne : retourne une page de secours
          if (event.request.destination === 'document') {
            return caches.match('/index.html');
          }
          return new Response('Hors ligne', { status: 503 });
        });
      })
  );
});

// Mise à jour du cache
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Messages du client
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  // Synchronisation en arrière-plan
  if (event.data && event.data.type === 'SYNC_DATA') {
    // Synchronisation des données lorsque la connexion est rétablie
    syncOfflineData();
  }
});

// Fonction de synchronisation des données hors-ligne
async function syncOfflineData() {
  try {
    // Récupérer les données stockées localement
    const offlineData = await getCachedData('offline_operations');
    
    if (offlineData && offlineData.length > 0) {
      // Envoyer les opérations en attente au serveur
      for (const operation of offlineData) {
        try {
          await fetch('/api/sync', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(operation),
          });
          
          // Supprimer l'opération une fois synchronisée
          await removeCachedData('offline_operations', operation.id);
        } catch (error) {
          console.error('Erreur de synchronisation:', error);
        }
      }
    }
  } catch (error) {
    console.error('Erreur de synchronisation générale:', error);
  }
}

// Fonctions utilitaires pour le stockage local
async function getCachedData(key) {
  const cache = await caches.open('offline-data');
  const response = await cache.match(key);
  if (response) {
    return response.json();
  }
  return null;
}

async function setCachedData(key, data) {
  const cache = await caches.open('offline-data');
  await cache.put(key, new Response(JSON.stringify(data)));
}

async function removeCachedData(key, id) {
  const cache = await caches.open('offline-data');
  const response = await cache.match(key);
  if (response) {
    const data = await response.json();
    const filteredData = data.filter(item => item.id !== id);
    await cache.put(key, new Response(JSON.stringify(filteredData)));
  }
}

// Notification de mise à jour disponible
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CHECK_FOR_UPDATES') {
    checkForUpdates();
  }
});

async function checkForUpdates() {
  try {
    const response = await fetch('/api/version');
    const version = await response.json();
    
    // Vérifier si une mise à jour est disponible
    if (version.newVersion) {
      self.clients.matchAll().then(clients => {
        clients.forEach(client => {
          client.postMessage({
            type: 'UPDATE_AVAILABLE',
            version: version.newVersion
          });
        });
      });
    }
  } catch (error) {
    console.error('Erreur lors de la vérification des mises à jour:', error);
  }
}