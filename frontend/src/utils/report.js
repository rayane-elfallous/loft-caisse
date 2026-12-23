// Couleurs fixes : une série garde la même couleur sur toutes les pages
export const REVENUE_SERIES = [
  { key: 'sessions', label: 'Sessions', color: '#C9A962' },
  { key: 'products', label: 'Produits', color: '#5E8D74' }
];

export const shortDH = (amount) =>
  `${Number(amount).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} DH`;

// Les `days` derniers jours, aujourd'hui compris, à l'heure de cet appareil
export const lastDays = (days) => {
  const end = new Date();
  end.setHours(24, 0, 0, 0);
  const start = new Date(end);
  start.setDate(start.getDate() - days);
  return { start, end };
};

// « 2026-12-23 » -> date locale (à midi, pour ne jamais changer de jour)
const dayToDate = (day) => new Date(`${day}T12:00:00`);

export const toChartDays = (days) =>
  days.map(day => ({
    ...day,
    id: day.date,
    label: dayToDate(day.date).toLocaleDateString('fr-FR', days.length > 7
      ? { day: '2-digit', month: '2-digit' }
      : { weekday: 'short' }),
    title: dayToDate(day.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  }));
