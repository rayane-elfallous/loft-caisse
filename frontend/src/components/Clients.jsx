import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { ChevronRight, Mail, Pencil, Phone, StickyNote, Trash2, UserPlus, Users } from 'lucide-react';
import { clientService } from '../services/clientService';
import { formatDate, formatDH } from '../utils/format';
import Modal from './Modal';
import { EmptyState, LoadError, PageHeader, SearchInput, Stat } from './PageParts';
import { ClientFormModal } from './PaymentModals';

const visits = (count) => (count === 0 ? 'Aucune visite' : `${count} visite${count > 1 ? 's' : ''}`);

const ClientDetails = ({ client, onEdit, onDeleted, onClose }) => {
  const [sessions, setSessions] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    clientService.getSessionsByClient(client.id)
      .then(data => setSessions(data.sessions))
      .catch(error => {
        toast.error(error.message);
        setSessions([]);
      });
  }, [client.id]);

  const remove = async () => {
    setDeleting(true);
    try {
      await clientService.deleteClient(client.id);
      toast.success('Client supprimé');
      onDeleted();
    } catch (error) {
      toast.error(error.message);
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <Modal title={client.name} onClose={onClose}>
      <ul className="space-y-2 text-text-primary">
        {client.phone && (
          <li className="flex items-center gap-3">
            <Phone className="h-4 w-4 shrink-0 text-primary-400" />
            <a href={`tel:${client.phone}`} className="hover:text-primary-400">{client.phone}</a>
          </li>
        )}
        {client.email && (
          <li className="flex items-center gap-3 min-w-0">
            <Mail className="h-4 w-4 shrink-0 text-primary-400" />
            <span className="truncate">{client.email}</span>
          </li>
        )}
        {client.notes && (
          <li className="flex items-start gap-3">
            <StickyNote className="h-4 w-4 mt-1 shrink-0 text-primary-400" />
            <span className="whitespace-pre-line break-words min-w-0">{client.notes}</span>
          </li>
        )}
      </ul>

      <div className="mt-5 flex justify-between rounded-lg bg-background-secondary px-4 py-3">
        <span className="text-text-muted">Total dépensé</span>
        <span className="font-bold text-primary-400">{formatDH(client.totalSpent)}</span>
      </div>

      <h3 className="mt-5 mb-1 font-semibold text-text-primary">Sessions</h3>
      {sessions === null ? (
        <p className="py-2 text-sm text-text-muted">Chargement...</p>
      ) : sessions.length === 0 ? (
        <p className="py-2 text-sm text-text-muted">Aucune session pour l'instant.</p>
      ) : (
        <ul className="max-h-48 overflow-y-auto divide-y divide-border-color text-sm">
          {sessions.map(session => (
            <li key={session.id} className="flex justify-between gap-3 py-2">
              <span>
                {formatDate(session.startTime)} · {session.sessionType === 'half_day' ? 'Demi-journée' : 'Journée'}
              </span>
              <span className={`shrink-0 ${session.status === 'completed' ? '' : 'text-success-500'}`}>
                {session.status === 'completed' ? formatDH(session.amountDue) : 'En cours'}
              </span>
            </li>
          ))}
        </ul>
      )}

      {confirmDelete ? (
        <div className="mt-6 space-y-3">
          <p className="text-sm text-text-primary">
            Supprimer {client.name} de la liste ? Ses paiements restent dans les comptes.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setConfirmDelete(false)}
              className="flex-1 min-h-[3rem] rounded-lg border border-border-color text-text-primary"
            >
              Non
            </button>
            <button
              onClick={remove}
              disabled={deleting}
              className="flex-1 min-h-[3rem] rounded-lg bg-red-500 hover:bg-red-600 text-white font-semibold disabled:opacity-40"
            >
              Oui, supprimer
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 flex gap-2">
          <button
            onClick={onEdit}
            className="flex-1 min-h-[3rem] flex items-center justify-center gap-2 rounded-lg bg-primary-500 hover:bg-primary-400 text-background-primary font-semibold transition-colors"
          >
            <Pencil className="h-4 w-4" />
            Modifier
          </button>
          <button
            onClick={() => setConfirmDelete(true)}
            aria-label={`Supprimer ${client.name}`}
            className="h-12 w-12 flex items-center justify-center rounded-lg border border-border-color text-text-muted hover:border-red-400 hover:text-red-400 transition-colors"
          >
            <Trash2 className="h-5 w-5" />
          </button>
        </div>
      )}
    </Modal>
  );
};

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(null); // { client } pour modifier, {} pour créer

  const load = useCallback(async () => {
    try {
      const data = await clientService.getClients();
      setClients(data.clients);
      setLoadError(null);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const closeDetails = useCallback(() => setSelected(null), []);

  const query = search.trim().toLowerCase();
  const shown = clients.filter(client =>
    [client.name, client.phone, client.email].some(value => (value || '').toLowerCase().includes(query))
  );

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Clients"
        subtitle="Coordonnées, visites et dépenses"
        icon={UserPlus}
        action="Nouveau client"
        shortAction="Nouveau"
        onAction={() => setForm({})}
      />

      {loadError && <LoadError message={loadError} onRetry={load} />}

      <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6">
        <Stat label="Clients" value={clients.length} />
        <Stat label="Visites" value={clients.reduce((sum, client) => sum + client.sessionCount, 0)} />
        <Stat label="Dépensé" value={`${clients.reduce((sum, client) => sum + client.totalSpent, 0).toLocaleString('fr-FR')} DH`} />
      </div>

      <div className="mb-4">
        <SearchInput label="Rechercher un client" value={search} onChange={setSearch} />
      </div>

      {loading ? (
        <div className="h-56 bg-card rounded-xl animate-pulse" />
      ) : shown.length === 0 ? (
        !loadError && (
          <EmptyState icon={Users}>
            <p>{clients.length === 0 ? 'Aucun client enregistré' : 'Aucun client trouvé'}</p>
          </EmptyState>
        )
      ) : (
        <ul className="bg-card border border-border-color rounded-xl divide-y divide-border-color overflow-hidden">
          {shown.map(client => (
            <li key={client.id}>
              <button
                onClick={() => setSelected(client)}
                className="w-full flex items-center gap-4 px-4 py-3 text-left hover:bg-background-secondary transition-colors"
              >
                <span className="h-10 w-10 shrink-0 flex items-center justify-center rounded-full bg-background-secondary font-semibold text-primary-400">
                  {client.name.charAt(0).toUpperCase()}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block font-medium text-text-primary truncate">{client.name}</span>
                  <span className="block text-sm text-text-muted truncate">
                    {client.phone || client.email || 'Pas de coordonnées'}
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block font-semibold text-primary-400">{formatDH(client.totalSpent)}</span>
                  <span className="block text-sm text-text-muted">
                    {visits(client.sessionCount)}
                    {client.lastVisit && (
                      <span className="hidden sm:inline"> · dernière le {formatDate(client.lastVisit)}</span>
                    )}
                  </span>
                </span>
                <ChevronRight className="hidden sm:block h-5 w-5 shrink-0 text-text-muted" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {selected && (
        <ClientDetails
          client={selected}
          onEdit={() => {
            setForm({ client: selected });
            setSelected(null);
          }}
          onDeleted={() => {
            setSelected(null);
            load();
          }}
          onClose={closeDetails}
        />
      )}

      {form && (
        <ClientFormModal
          client={form.client}
          onSave={() => {
            toast.success(form.client ? 'Client modifié' : 'Client ajouté');
            setForm(null);
            load();
          }}
          onCancel={() => setForm(null)}
        />
      )}
    </div>
  );
};

export default Clients;
