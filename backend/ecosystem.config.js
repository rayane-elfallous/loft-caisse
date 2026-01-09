module.exports = {
  apps: [{
    name: 'loft-work-lounge',
    script: './dist/server.js',
    instances: 'max', // Utilise tous les cœurs disponibles
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development',
      PORT: 3001
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3001
    },
    // Options de redémarrage
    max_restarts: 10,
    min_uptime: '10s',
    max_memory_restart: '1G',
    
    // Options de logging
    log_file: './logs/combined.log',
    out_file: './logs/out.log',
    error_file: './logs/error.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    
    // Options de surveillance
    watch: false, // Désactivé en production
    ignore_watch: ['node_modules', 'logs'],
    
    // Options de performance
    node_args: '--max-old-space-size=4096',
    
    // Options de sécurité
    kill_timeout: 5000,
    wait_ready: true,
    
    // Options de déploiement
    source_map_support: true,
    disable_source_map_support: false
  }]
};