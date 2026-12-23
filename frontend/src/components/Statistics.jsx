import React, { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import { Download, TrendingUp } from 'lucide-react';
import { statisticsService } from '../services/statisticsService';
import { formatDate } from '../utils/format';
import { lastDays, REVENUE_SERIES, shortDH, toChartDays } from '../utils/report';
import BarChart from './BarChart';
import { EmptyState, LoadError, PageHeader, Stat } from './PageParts';

const PERIODS = [
  { days: 1, label: "Aujourd'hui", before: 'Hier' },
  { days: 7, label: '7 jours', before: '7 jours avant' },
  { days: 30, label: '30 jours', before: '30 jours avant' }
];
const SALES_SERIES = [{ key: 'sales', label: 'Ventes', color: '#C9A962' }];
const countSales = (count) => `${count} vente${count > 1 ? 's' : ''}`;

// Du premier au dernier horaire utile (9h-23h, élargi si une vente tombe en dehors)
const openingHours = (hours) => {
  const used = hours.filter(({ sales }) => sales > 0).map(({ hour }) => hour);
  const first = Math.min(9, ...used);
  const last = Math.max(22, ...used);
  return hours.slice(first, last + 1).map(({ hour, sales }) => ({
    id: hour,
    label: `${hour}h`,
    title: `De ${hour}h à ${hour + 1}h`,
    sales
  }));
};

const downloadCsv = (days) => {
  // Point-virgule, virgule décimale et BOM : le fichier s'ouvre tel quel dans Excel en français
  const number = (value) => String(value).replace('.', ',');
  const lines = [
    ['Date', 'Sessions (DH)', 'Produits (DH)', 'Total (DH)', 'Ventes'],
    ...days.map(day => [
      formatDate(`${day.date}T12:00:00`), number(day.sessions), number(day.products), number(day.revenue), day.sales
    ])
  ];
  const blob = new Blob([`\uFEFF${lines.map(line => line.join(';')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `ventes-${days[0].date}-au-${days[days.length - 1].date}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
};

const Card = ({ title, children }) => (
  <section className="bg-card border border-border-color rounded-xl p-5">
    <h2 className="mb-4 text-lg font-semibold text-text-primary">{title}</h2>
    {children}
  </section>
);

const Row = ({ label, value }) => (
  <li className="flex justify-between gap-4 py-2.5">
    <span className="text-text-muted">{label}</span>
    <span className="font-semibold text-text-primary">{value}</span>
  </li>
);

const Statistics = () => {
  const [period, setPeriod] = useState(PERIODS[1]);
  const [shown, setShown] = useState(null); // { period, report }
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const lastRequest = useRef(0);

  const load = useCallback(async () => {
    lastRequest.current += 1;
    const request = lastRequest.current;
    setLoading(true);
    try {
      const { start, end } = lastDays(period.days);
      const { report } = await statisticsService.getReport(start, end);
      // Une réponse en retard ne doit pas remplacer la période choisie ensuite
      if (request !== lastRequest.current) return;
      setShown({ period, report });
      setLoadError(null);
    } catch (error) {
      if (request === lastRequest.current) setLoadError(error.message);
    } finally {
      if (request === lastRequest.current) setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    load();
  }, [load]);

  const report = shown?.report;
  const totals = report?.totals;

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Statistiques"
        subtitle="Remboursements déduits"
        icon={Download}
        action="Exporter (Excel)"
        shortAction="Exporter"
        onAction={() => (report ? downloadCsv(report.days) : toast.error('Aucune donnée à exporter'))}
      />

      <div className="flex flex-wrap gap-2 mb-6" role="group" aria-label="Période">
        {PERIODS.map(option => (
          <button
            key={option.days}
            onClick={() => setPeriod(option)}
            aria-pressed={period === option}
            className={`px-4 py-2.5 rounded-full text-sm font-medium border transition-colors ${
              period === option
                ? 'bg-primary-500 border-primary-500 text-background-primary'
                : 'border-border-color text-text-muted hover:text-text-primary hover:border-primary-500'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {loadError && <LoadError message={loadError} onRetry={load} />}

      {!report ? (
        !loadError && <div className="h-96 bg-card rounded-xl animate-pulse" />
      ) : (
        <div className={`space-y-4 transition-opacity ${loading ? 'opacity-50' : ''}`}>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
            <Stat label="Encaissé" value={shortDH(totals.revenue)} note={`${shown.period.before} : ${shortDH(report.previousRevenue)}`} />
            <Stat label="Ventes" value={totals.sales} />
            <Stat label="Moyenne par vente" value={shortDH(totals.averageSale)} />
            <Stat label="Sessions vendues" value={totals.sessionCount} />
          </div>

          {shown.period.days > 1 && (
            <Card title="Encaissé par jour (DH)">
              <BarChart
                name="Encaissé par jour"
                data={toChartDays(report.days)}
                series={REVENUE_SERIES}
                format={shortDH}
                labelEvery={shown.period.days > 7 ? 7 : 1}
              />
              <details className="mt-4">
                <summary className="py-2 cursor-pointer text-sm text-primary-400">Voir le tableau</summary>
                <div className="max-h-72 overflow-auto">
                  <table className="w-full text-sm text-right tabular-nums">
                    <thead className="text-text-muted">
                      <tr>
                        <th className="py-2 text-left font-medium">Date</th>
                        <th className="py-2 pl-3 font-medium">Sessions</th>
                        <th className="py-2 pl-3 font-medium">Produits</th>
                        <th className="py-2 pl-3 font-medium">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-color">
                      {[...report.days].reverse().map(day => (
                        <tr key={day.date}>
                          <td className="py-2 text-left">{formatDate(`${day.date}T12:00:00`)}</td>
                          <td className="py-2 pl-3">{day.sessions.toLocaleString('fr-FR')}</td>
                          <td className="py-2 pl-3">{day.products.toLocaleString('fr-FR')}</td>
                          <td className="py-2 pl-3 font-semibold">{day.revenue.toLocaleString('fr-FR')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </Card>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <Card title="Ventes par heure">
              <BarChart
                name="Nombre de ventes par heure"
                data={openingHours(report.hours)}
                series={SALES_SERIES}
                format={countSales}
                labelEvery={3}
              />
            </Card>

            <Card title="Produits les plus vendus">
              {report.topProducts.length === 0 ? (
                <EmptyState icon={TrendingUp}><p>Aucun produit vendu sur cette période</p></EmptyState>
              ) : (
                <ol className="space-y-4">
                  {report.topProducts.map(product => (
                    <li key={product.id}>
                      <div className="flex justify-between gap-3">
                        <span className="font-medium text-text-primary truncate">{product.name}</span>
                        <span className="shrink-0 text-text-primary">
                          <span className="font-semibold">{product.quantity}</span>
                          <span className="text-text-muted"> · {shortDH(product.revenue)}</span>
                        </span>
                      </div>
                      <div
                        className="mt-1.5 h-2 rounded-r bg-primary-500"
                        style={{ width: `${(product.quantity / report.topProducts[0].quantity) * 100}%` }}
                      />
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          </div>

          <Card title="Détail des encaissements">
            <ul className="divide-y divide-border-color -mt-2">
              <Row label="Sessions" value={shortDH(totals.sessions)} />
              <Row label="Produits" value={shortDH(totals.products)} />
              <Row label="Payé en espèces" value={shortDH(totals.cash)} />
              <Row label="Payé par carte" value={shortDH(totals.card)} />
              <Row label="Remboursé (déjà déduit)" value={shortDH(totals.refunds)} />
            </ul>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Statistics;
