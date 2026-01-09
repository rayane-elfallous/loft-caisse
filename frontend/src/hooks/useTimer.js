import { useState, useEffect, useRef } from 'react';

/**
 * Hook personnalisé pour gérer un timer
 * @param {number} initialDuration - Durée initiale en millisecondes
 * @param {boolean} autoStart - Démarrer automatiquement le timer
 * @returns {Object} État et méthodes du timer
 */
export const useTimer = (initialDuration = 0, autoStart = false) => {
  const [duration, setDuration] = useState(initialDuration);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [laps, setLaps] = useState([]);
  
  const intervalRef = useRef(null);
  const startTimeRef = useRef(null);
  const pauseTimeRef = useRef(null);
  const totalPauseTimeRef = useRef(0);

  // Démarrer le timer
  const start = () => {
    if (isRunning) return;
    
    startTimeRef.current = Date.now() - duration;
    pauseTimeRef.current = null;
    setIsRunning(true);
  };

  // Mettre en pause le timer
  const pause = () => {
    if (!isRunning) return;
    
    pauseTimeRef.current = Date.now();
    setIsRunning(false);
  };

  // Reprendre le timer
  const resume = () => {
    if (isRunning) return;
    
    if (pauseTimeRef.current) {
      totalPauseTimeRef.current += Date.now() - pauseTimeRef.current;
    }
    
    startTimeRef.current = Date.now() - duration;
    pauseTimeRef.current = null;
    setIsRunning(true);
  };

  // Arrêter le timer
  const stop = () => {
    setIsRunning(false);
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  };

  // Réinitialiser le timer
  const reset = (newDuration = 0) => {
    stop();
    setDuration(newDuration);
    setLaps([]);
    totalPauseTimeRef.current = 0;
  };

  // Ajouter un tour
  const lap = () => {
    if (isRunning) {
      const currentLap = {
        time: duration,
        timestamp: Date.now(),
        formatted: formatTime(duration)
      };
      setLaps(prev => [...prev, currentLap]);
    }
  };

  // Effacer les tours
  const clearLaps = () => {
    setLaps([]);
  };

  // Mettre à jour la durée
  const updateDuration = (newDuration) => {
    setDuration(newDuration);
    if (isRunning) {
      startTimeRef.current = Date.now() - newDuration;
    }
  };

  // Calculer la durée actuelle
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        const now = Date.now();
        const elapsed = now - startTimeRef.current - totalPauseTimeRef.current;
        setDuration(elapsed);
      }, 100);
    } else {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  // Formater le temps
  const formatTime = (timeInMs) => {
    const totalSeconds = Math.floor(timeInMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = Math.floor((timeInMs % 1000) / 10);

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
  };

  // Formater en heures:minutes:secondes seulement
  const formatTimeHMS = (timeInMs) => {
    const totalSeconds = Math.floor(timeInMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Calculer le pourcentage de progression
  const getProgressPercentage = (maxDuration) => {
    if (!maxDuration || duration <= 0) return 0;
    return Math.min((duration / maxDuration) * 100, 100);
  };

  // Vérifier si le timer est expiré
  const isExpired = (maxDuration) => {
    return maxDuration && duration >= maxDuration;
  };

  return {
    // État
    duration,
    isRunning,
    laps,
    
    // Temps formatés
    formattedTime: formatTime(duration),
    formattedTimeHMS: formatTimeHMS(duration),
    
    // Méthodes
    start,
    pause,
    resume,
    stop,
    reset,
    lap,
    clearLaps,
    updateDuration,
    
    // Utilitaires
    formatTime,
    formatTimeHMS,
    getProgressPercentage,
    isExpired,
    
    // Getters
    getDuration: () => duration,
    isPaused: !isRunning && duration > 0,
    hasLaps: laps.length > 0
  };
};

/**
 * Hook pour gérer un timer avec intervalle personnalisé
 * @param {number} interval - Intervalle de mise à jour en millisecondes
 */
export const useCustomTimer = (interval = 1000) => {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTime(prev => prev + interval);
      }, interval);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning, interval]);

  const start = () => setIsRunning(true);
  const stop = () => setIsRunning(false);
  const reset = () => {
    setTime(0);
    stop();
  };

  return {
    time,
    isRunning,
    start,
    stop,
    reset,
    formattedTime: new Date(time).toISOString().substr(11, 8)
  };
};

/**
 * Hook pour gérer un compte à rebours
 * @param {number} initialTime - Temps initial en millisecondes
 */
export const useCountdown = (initialTime) => {
  const [timeLeft, setTimeLeft] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1000) {
            setIsRunning(false);
            return 0;
          }
          return prev - 1000;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning, timeLeft]);

  const start = () => setIsRunning(true);
  const pause = () => setIsRunning(false);
  const reset = (newTime = initialTime) => {
    setTimeLeft(newTime);
    setIsRunning(false);
  };

  const formatCountdown = (time) => {
    const minutes = Math.floor(time / 60000);
    const seconds = Math.floor((time % 60000) / 1000);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return {
    timeLeft,
    isRunning,
    start,
    pause,
    reset,
    formattedTime: formatCountdown(timeLeft),
    isFinished: timeLeft === 0 && !isRunning
  };
};