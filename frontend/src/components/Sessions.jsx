import React, { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  CheckCircle,
  Clock,
  CreditCard,
  Pause,
  Play,
  PlusCircle,
  Search,
  Trash2,
  User,
  UserPlus,
  X
} from 'lucide-react';
import { clientService } from '../services/clientService';
import { sessionService } from '../services/sessionService';
import { formatDH } from '../utils/format';
import { EmptyState, LoadError, PageHeader, Stat } from './PageParts';
import { CheckoutModal, ClientFormModal, ReceiptModal } from './PaymentModals';

const HOUR = 60 * 60 * 1000;
const CLOSING_HOUR = 23;
const TYPES = {
  half_day: { label: 'Demi-journée', detail: '5 heures' },
  full_day: { label: 'Journée complète', detail: 'De 9h à 23h' }
};

const formatTime = (date) =>
  new Date(date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

const formatDuration = (ms) => {
  const minutes = Math.floor(Math.max(0, ms) / 60000);
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
};

const formatClock = (ms) => {
  const seconds = Math.floor(Math.max(0, ms) / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(part => String(part).padStart(2, '0'))
    .join(':');
};

// Temps passé (hors pauses) et temps restant d'une session ouverte
const sessionTime = (session, now) => {
  const start = new Date(session.startTime).getTime();
  const end = session.pausedAt ? new Date(session.pausedAt).getTime() : now;
  const elapsed = Math.max(0, end - start - (session.pauseDuration || 0));

  if (session.sessionType === 'half_day') {
    return { elapsed, total: 5 * HOUR, remaining: 5 * HOUR - elapsed };
  }
  const closing = new Date(start);
  closing.setHours(CLOSING_HOUR, 0, 0, 0);
  return { elapsed, total: closing - start, remaining: closing - now };
};

const SessionCard = ({ session, now, busy, onTimer, onCheckout, onCancel }) => {
  const [confirmCancel, setConfirmCancel] = useState(false);
  const { elapsed, total, remaining } = sessionTime(session, now);
  const paused = session.status === 'paused';
  const late = remaining <= 0;
  const progress = total > 0 ? Math.min(100, Math.max(0, 100 - (remaining / total) * 100)) : 100;

  return (
    <article className="flex flex-col bg-card border border-border-color rounded-xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-lg text-text-primary truncate">{session.client.name}</h3>
          <p className="text-sm text-text-muted">
            {TYPES[session.sessionType].label} · depuis {formatTime(session.startTime)}
          </p>
        </div>
        <span className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium border ${
          paused
            ? 'border-warning-500/40 text-warning-500'
            : 'border-success-500/40 text-success-500'
        }`}>
          {paused ? 'En pause' : 'En cours'}
        </span>
      </div>

      <p className="mt-4 font-display text-4xl font-bold tabular-nums text-text-primary">
        {formatClock(elapsed)}
      </p>

      <div className="mt-3 h-2 rounded-full bg-background-secondary overflow-hidden">
        <div
          className={`h-full rounded-full ${late ? 'bg-error-500' : 'bg-primary-500'}`}
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className={`mt-2 text-sm ${late ? 'text-error-500 font-medium' : 'text-text-muted'}`}>
        {late ? `Temps dépassé de ${formatDuration(-remaining)}` : `Reste ${formatDuration(remaining)}`}
      </p>

      {confirmCancel ? (
        <div className="mt-5 space-y-3">
          <p className="text-sm text-text-primary">Annuler cette session sans encaisser ?</p>
          <div className="flex gap-2">
            <button
              onClick={() => setConfirmCancel(false)}
              className="flex-1 min-h-[3rem] rounded-lg border border-border-color text-text-primary"
            >
              Non
            </button>
            <button
              onClick={() => onCancel(session)}
              disabled={busy}
              className="flex-1 min-h-[3rem] rounded-lg bg-red-500 hover:bg-red-600 text-white font-semibold disabled:opacity-40"
            >
              Oui, annuler
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-5 flex gap-2">
          <button
            onClick={() => onCheckout(session)}
            disabled={busy}
            className="flex-1 min-h-[3rem] flex items-center justify-center gap-2 rounded-lg bg-primary-500 hover:bg-primary-400 text-background-primary font-semibold transition-colors disabled:opacity-40"
          >
            <CreditCard className="h-5 w-5" />
            Encaisser {session.amountDue} DH
          </button>
          <button
            onClick={() => onTimer(session)}
            disabled={busy}
            aria-label={paused ? `Reprendre la session de ${session.client.name}` : `Mettre en pause la session de ${session.client.name}`}
            className="h-12 w-12 flex items-center justify-center rounded-lg border border-border-color hover:border-primary-500 hover:text-primary-400 transition-colors disabled:opacity-40"
          >
            {paused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
          </button>
          <button
            onClick={() => setConfirmCancel(true)}
            aria-label={`Annuler la session de ${session.client.name}`}
            className="h-12 w-12 flex items-center justify-center rounded-lg border border-border-color text-text-muted hover:border-red-400 hover:text-red-400 transition-colors"
          >
            <Trash2 className="h-5 w-5" />
          </button>
        </div>
      )}
    </article>
  );
};

const NewSessionModal = ({ rates, openClientIds, onCreate, onClose, busy }) => {
  const [clients, setClients] = useState(null);
  const [search, setSearch] = useState('');
  const [client, setClient] = useState(null);
  const [type, setType] = useState('half_day');
  const [showClientForm, setShowClientForm] = useState(false);

  useEffect(() => {
    clientService.getClients()
      .then(data => setClients(data.clients))
      .catch(error => {
        toast.error(error.message);
        setClients([]);
      });
  }, []);

  const query = search.trim().toLowerCase();
  const matches = (clients || [])
    .filter(c => c.name.toLowerCase().includes(query) || (c.phone || '').includes(query))
    .slice(0, 6);

  if (showClientForm) {
    return (
      <ClientFormModal
        onSave={(created) => {
          setClient(created);
          setShowClientForm(false);
        }}
        onCancel={() => setShowClientForm(false)}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-session-title"
        className="bg-card border border-border-color rounded-xl p-6 w-full max-w-md max-h-full overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 id="new-session-title" className="text-lg font-semibold text-text-primary">Nouvelle session</h2>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="h-11 w-11 -mr-3 flex items-center justify-center rounded-lg text-text-muted hover:text-text-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm font-medium text-text-muted mb-2">Client</p>
        {client ? (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-primary-500 bg-background-secondary px-4 py-3">
            <span className="flex items-center gap-3 min-w-0">
              <User className="h-5 w-5 shrink-0 text-primary-400" />
              <span className="font-medium truncate">{client.name}</span>
            </span>
            <button onClick={() => setClient(null)} className="text-sm text-primary-400 hover:text-primary-300">
              Changer
            </button>
          </div>
        ) : (
          <>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-text-muted pointer-events-none" />
              <input
                type="search"
                autoFocus
                aria-label="Rechercher un client"
                placeholder="Nom ou téléphone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-background-secondary border border-border-color rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30"
              />
            </div>
            <ul className="mt-2 divide-y divide-border-color">
              {matches.map(c => {
                const open = openClientIds.has(c.id);
                return (
                  <li key={c.id}>
                    <button
                      onClick={() => setClient(c)}
                      disabled={open}
                      className="w-full min-h-[3rem] flex items-center justify-between gap-3 px-2 py-2 text-left hover:text-primary-400 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="truncate">{c.name}</span>
                      <span className="shrink-0 text-sm text-text-muted">{open ? 'Déjà en session' : c.phone}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {clients && matches.length === 0 && (
              <p className="py-3 text-sm text-text-muted">
                {clients.length === 0 ? 'Aucun client enregistré.' : 'Aucun client trouvé.'}
              </p>
            )}
            <button
              onClick={() => setShowClientForm(true)}
              className="mt-2 w-full min-h-[3rem] flex items-center justify-center gap-2 rounded-lg border border-dashed border-border-color text-primary-400 hover:border-primary-500"
            >
              <UserPlus className="h-5 w-5" />
              Nouveau client
            </button>
          </>
        )}

        <p className="text-sm font-medium text-text-muted mt-5 mb-2">Formule</p>
        <div className="grid grid-cols-2 gap-3">
          {Object.entries(TYPES).map(([key, { label, detail }]) => (
            <button
              key={key}
              onClick={() => setType(key)}
              aria-pressed={type === key}
              className={`rounded-lg border p-3 text-left transition-colors ${
                type === key ? 'border-primary-500 bg-primary-500/10' : 'border-border-color hover:border-primary-500'
              }`}
            >
              <span className="block font-medium text-text-primary">{label}</span>
              <span className="block text-xs text-text-muted">{detail}</span>
              <span className="block mt-2 font-display text-xl font-bold text-primary-400">
                {rates ? `${rates[key]} DH` : '…'}
              </span>
            </button>
          ))}
        </div>

        <button
          onClick={() => onCreate(client.id, type)}
          disabled={!client || busy}
          className="mt-6 w-full py-4 rounded-lg bg-primary-500 hover:bg-primary-400 text-background-primary font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {client ? 'Démarrer la session' : 'Choisissez un client'}
        </button>
      </div>
    </div>
  );
};

const Sessions = () => {
  const [active, setActive] = useState([]);
  const [history, setHistory] = useState([]);
  const [rates, setRates] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [showNew, setShowNew] = useState(false);
  const [paying, setPaying] = useState(null);
  const [checkoutData, setCheckoutData] = useState({ paymentMethod: 'cash', amountPaid: 0 });
  const [receipt, setReceipt] = useState(null);
  const working = useRef(false);

  const load = useCallback(async () => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    try {
      const [open, done] = await Promise.all([
        sessionService.getActiveSessions(),
        sessionService.getHistory(start, end)
      ]);
      setActive(open.sessions);
      setHistory(done.sessions);
      setLoadError(null);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    sessionService.getRates().then(data => setRates(data.rates)).catch(error => toast.error(error.message));
    // Un autre appareil peut ouvrir ou fermer des sessions
    const refresh = setInterval(load, 30000);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(refresh);
      clearInterval(tick);
    };
  }, [load]);

  // Une seule action à la fois, puis on relit l'état réel du serveur
  const run = async (action) => {
    if (working.current) return;
    working.current = true;
    setBusy(true);
    try {
      await action();
    } catch (error) {
      toast.error(error.message);
    } finally {
      await load();
      working.current = false;
      setBusy(false);
    }
  };

  const createSession = (clientId, type) => run(async () => {
    const { session } = await sessionService.createSession(clientId, type);
    setShowNew(false);
    toast.success(`Session ouverte pour ${session.client.name}`);
  });

  const toggleTimer = (session) => run(() =>
    session.status === 'paused'
      ? sessionService.resumeSession(session.id)
      : sessionService.pauseSession(session.id)
  );

  const cancelSession = (session) => run(async () => {
    await sessionService.cancelSession(session.id);
    toast.success('Session annulée');
  });

  const openCheckout = (session) => {
    setCheckoutData({ paymentMethod: 'cash', amountPaid: session.amountDue });
    setPaying(session);
  };

  const confirmCheckout = () => run(async () => {
    const result = await sessionService.checkoutSession(
      paying.id,
      checkoutData.paymentMethod,
      checkoutData.amountPaid
    );
    setPaying(null);
    setReceipt(result.receipt);
  });

  const collected = history.reduce((sum, session) => sum + session.amountDue, 0);

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Sessions"
        subtitle="Clients présents et encaissements du jour"
        icon={PlusCircle}
        action="Nouvelle session"
        shortAction="Nouvelle"
        onAction={() => setShowNew(true)}
      />

      {loadError && <LoadError message={loadError} onRetry={load} />}

      <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-8">
        <Stat label="En cours" value={active.length} />
        <Stat label="Terminées" value={history.length} />
        <Stat label="Encaissé" value={`${collected} DH`} />
      </div>

      <h2 className="text-lg font-semibold text-text-primary mb-3">En cours</h2>
      {loading ? (
        <div className="h-56 bg-card rounded-xl animate-pulse" />
      ) : active.length === 0 ? (
        <EmptyState icon={Clock}>
          <p>Aucune session en cours</p>
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
          {active.map(session => (
            <SessionCard
              key={session.id}
              session={session}
              now={now}
              busy={busy}
              onTimer={toggleTimer}
              onCheckout={openCheckout}
              onCancel={cancelSession}
            />
          ))}
        </div>
      )}

      <h2 className="text-lg font-semibold text-text-primary mt-8 mb-3">Terminées aujourd'hui</h2>
      {history.length === 0 ? (
        <p className="text-text-muted">Aucune session terminée aujourd'hui.</p>
      ) : (
        <ul className="bg-card border border-border-color rounded-xl divide-y divide-border-color">
          {history.map(session => (
            <li key={session.id} className="flex items-center justify-between gap-4 px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <CheckCircle className="h-5 w-5 shrink-0 text-success-500" />
                <div className="min-w-0">
                  <p className="font-medium text-text-primary truncate">{session.client.name}</p>
                  <p className="text-sm text-text-muted">
                    {TYPES[session.sessionType].label} · {formatTime(session.startTime)} – {formatTime(session.endTime)}
                  </p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-semibold text-primary-400">{formatDH(session.amountDue)}</p>
                <p className="text-sm text-text-muted">{session.paymentMethod === 'cash' ? 'Espèces' : 'Carte'}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {showNew && (
        <NewSessionModal
          rates={rates}
          openClientIds={new Set(active.map(session => session.client.id))}
          onCreate={createSession}
          onClose={() => setShowNew(false)}
          busy={busy}
        />
      )}

      {paying && (
        <CheckoutModal
          total={paying.amountDue}
          checkoutData={checkoutData}
          setCheckoutData={setCheckoutData}
          calculateChange={() => Math.max(0, checkoutData.amountPaid - paying.amountDue)}
          onConfirm={confirmCheckout}
          onCancel={() => setPaying(null)}
          loading={busy}
        />
      )}

      {receipt && (
        <ReceiptModal receipt={receipt} title="Session encaissée" onClose={() => setReceipt(null)} />
      )}
    </div>
  );
};

export default Sessions;
