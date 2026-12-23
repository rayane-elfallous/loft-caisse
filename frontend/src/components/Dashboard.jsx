import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Clock, CreditCard, Receipt, ShoppingBag } from 'lucide-react';
import { statisticsService } from '../services/statisticsService';
import { lastDays, REVENUE_SERIES, shortDH, toChartDays } from '../utils/report';
import BarChart from './BarChart';
import { EmptyState, LoadError, PageHeader, Stat } from './PageParts';

const saleTitle = ({ type, sessionType, items }) =>
  type === 'session'
    ? `Session ${sessionType === 'full_day' ? 'journée complète' : 'demi-journée'}`
    : items.map(({ name, quantity }) => (quantity > 1 ? `${quantity} × ${name}` : name)).join(', ');

const saleTime = (date) => {
  const day = new Date(date);
  const time = day.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return day.toDateString() === new Date().toDateString()
    ? time
    : `${day.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })} à ${time}`;
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState(null);

  const load = useCallback(async () => {
    try {
      const { start, end } = lastDays(7);
      const [{ report }, { overview }] = await Promise.all([
        statisticsService.getReport(start, end),
        statisticsService.getOverview()
      ]);
      setData({ report, overview });
      setLoadError(null);
    } catch (error) {
      setLoadError(error.message);
    }
  }, []);

  useEffect(() => {
    load();
    const refresh = setInterval(load, 60000);
    return () => clearInterval(refresh);
  }, [load]);

  const days = data?.report.days || [];
  const today = days[days.length - 1];
  const yesterday = days[days.length - 2];

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Tableau de bord"
        subtitle={new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
        icon={CreditCard}
        action="Ouvrir la caisse"
        shortAction="Caisse"
        onAction={() => navigate('/pos')}
      />

      {loadError && <LoadError message={loadError} onRetry={load} />}

      {!data ? (
        !loadError && <div className="h-96 bg-card rounded-xl animate-pulse" />
      ) : (
        <>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-6">
            <Stat label="Encaissé aujourd'hui" value={shortDH(today.revenue)} note={`Hier : ${shortDH(yesterday.revenue)}`} />
            <Stat label="Ventes aujourd'hui" value={today.sales} note={`Hier : ${yesterday.sales}`} />
            <Stat label="Sessions en cours" value={data.overview.activeSessions} note={<Link to="/sessions" className="text-primary-400 hover:text-primary-300">Voir les sessions</Link>} />
            <Stat label="Encaissé sur 7 jours" value={shortDH(data.report.totals.revenue)} note={`7 jours avant : ${shortDH(data.report.previousRevenue)}`} />
          </div>

          {data.overview.lowStock.length > 0 && (
            <Link
              to="/products"
              className="mb-6 flex items-start gap-3 rounded-xl border border-warning-500/40 bg-card p-4 hover:border-warning-500"
            >
              <AlertTriangle className="h-5 w-5 mt-0.5 shrink-0 text-warning-500" />
              <span>
                <span className="font-semibold">Stock à surveiller : </span>
                {data.overview.lowStock
                  .map(({ name, stock }) => `${name} (${stock === 0 ? 'épuisé' : `reste ${stock}`})`)
                  .join(', ')}
              </span>
            </Link>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <section className="bg-card border border-border-color rounded-xl p-5">
              <h2 className="mb-4 text-lg font-semibold text-text-primary">Encaissé par jour (DH)</h2>
              <BarChart
                name="Encaissé par jour sur 7 jours"
                data={toChartDays(days)}
                series={REVENUE_SERIES}
                format={shortDH}
              />
            </section>

            <section className="bg-card border border-border-color rounded-xl p-5">
              <h2 className="mb-2 text-lg font-semibold text-text-primary">Dernières ventes</h2>
              {data.overview.recentSales.length === 0 ? (
                <EmptyState icon={Receipt}><p>Aucune vente pour l'instant</p></EmptyState>
              ) : (
                <ul className="divide-y divide-border-color">
                  {data.overview.recentSales.map(sale => {
                    const Icon = sale.type === 'session' ? Clock : ShoppingBag;
                    return (
                      <li key={sale.id} className="flex items-center gap-3 py-2.5">
                        <Icon className="h-5 w-5 shrink-0 text-primary-400" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-text-primary truncate">{saleTitle(sale)}</p>
                          <p className="text-sm text-text-muted truncate">
                            {saleTime(sale.date)} · {sale.paymentMethod === 'cash' ? 'Espèces' : 'Carte'}
                            {sale.client && ` · ${sale.client}`}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-semibold text-primary-400">{shortDH(sale.amount)}</p>
                          {sale.refunded > 0 && (
                            <p className="text-sm text-error-500">Remboursé {shortDH(sale.refunded)}</p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
