import React, { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { Eye, EyeOff, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { sessionService } from '../services/sessionService';
import { shortDH } from '../utils/report';

const MIN_LENGTH = 8;
const ROLES = { admin: 'Administrateur', staff: 'Caissier' };

const Section = ({ title, children }) => (
  <section className="bg-card border border-border-color rounded-xl p-5 sm:p-6">
    <h2 className="mb-3 text-lg font-semibold text-text-primary">{title}</h2>
    {children}
  </section>
);

const Row = ({ label, children }) => (
  <div className="flex justify-between gap-4 py-2.5">
    <dt className="shrink-0 text-text-muted">{label}</dt>
    <dd className="min-w-0 text-right font-medium text-text-primary break-words">{children}</dd>
  </div>
);

const PasswordForm = () => {
  const { changePassword } = useAuth();
  const empty = { current: '', next: '', confirm: '' };
  const [values, setValues] = useState(empty);
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const mismatch = values.confirm !== '' && values.confirm !== values.next;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving || mismatch) return;
    if (values.next === values.current) {
      toast.error("Le nouveau mot de passe est identique à l'ancien");
      return;
    }
    setSaving(true);
    // changePassword affiche lui-même le message de réussite ou d'erreur
    const { success } = await changePassword(values.current, values.next);
    if (success) setValues(empty);
    setSaving(false);
  };

  const field = (key, label, autoComplete, minLength) => (
    <div>
      <label htmlFor={`password-${key}`} className="block text-sm font-medium text-text-muted mb-2">{label}</label>
      <input
        id={`password-${key}`}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        value={values[key]}
        onChange={(e) => setValues({ ...values, [key]: e.target.value })}
        minLength={minLength}
        required
        className="w-full px-4 py-3 bg-background-secondary border border-border-color rounded-lg text-text-primary focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30"
      />
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {field('current', 'Mot de passe actuel', 'current-password')}
      {field('next', `Nouveau mot de passe (${MIN_LENGTH} caractères minimum)`, 'new-password', MIN_LENGTH)}
      {field('confirm', 'Confirmer le nouveau mot de passe', 'new-password')}
      {mismatch && <p role="alert" className="text-sm text-error-500">Les deux mots de passe sont différents.</p>}

      <button
        type="button"
        onClick={() => setVisible(!visible)}
        className="flex items-center gap-2 py-2 text-sm text-text-muted hover:text-text-primary"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        {visible ? 'Masquer les mots de passe' : 'Afficher les mots de passe'}
      </button>

      <button
        type="submit"
        disabled={saving || mismatch}
        className="w-full py-3 rounded-lg bg-primary-500 hover:bg-primary-400 text-background-primary font-semibold transition-colors disabled:opacity-40"
      >
        Changer le mot de passe
      </button>
    </form>
  );
};

const Settings = () => {
  const { user, logout } = useAuth();
  const [rates, setRates] = useState(null);

  useEffect(() => {
    sessionService.getRates().then(data => setRates(data.rates)).catch(error => toast.error(error.message));
  }, []);

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl lg:text-3xl font-bold text-text-primary">Paramètres</h1>
        <p className="text-sm text-text-muted">Votre compte et les règles de la caisse</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
        <div className="space-y-4">
          <Section title="Mon compte">
            <dl className="divide-y divide-border-color">
              <Row label="Nom">{user.name}</Row>
              <Row label="Email">{user.email}</Row>
              <Row label="Rôle">{ROLES[user.role]}</Row>
            </dl>
            <button
              onClick={logout}
              className="mt-4 w-full min-h-[3rem] flex items-center justify-center gap-2 rounded-lg border border-border-color text-text-primary hover:border-primary-500 transition-colors"
            >
              <LogOut className="h-5 w-5" />
              Se déconnecter
            </button>
          </Section>

          <Section title="Tarifs et horaires">
            <dl className="divide-y divide-border-color">
              <Row label="Demi-journée (5 heures)">{rates ? shortDH(rates.half_day) : '…'}</Row>
              <Row label="Journée complète">{rates ? shortDH(rates.full_day) : '…'}</Row>
              <Row label="Ouverture">Tous les jours, 9h à 23h</Row>
            </dl>
            <p className="mt-3 text-sm text-text-muted">
              Les prix des boissons se changent dans la page Produits.
            </p>
          </Section>
        </div>

        <Section title="Mot de passe">
          <PasswordForm />
        </Section>
      </div>
    </div>
  );
};

export default Settings;
