import React from 'react';
import { Search } from 'lucide-react';

// Éléments communs à toutes les pages de gestion

export const PageHeader = ({ title, subtitle, icon: Icon, action, shortAction, onAction }) => (
  <div className="mb-6 flex items-end justify-between gap-4">
    <div>
      <h1 className="text-2xl lg:text-3xl font-bold text-text-primary">{title}</h1>
      <p className="text-sm text-text-muted">{subtitle}</p>
    </div>
    <button
      onClick={onAction}
      className="shrink-0 flex items-center gap-2 px-4 sm:px-5 py-3 rounded-lg bg-primary-500 hover:bg-primary-400 text-background-primary font-semibold transition-colors"
    >
      <Icon className="h-5 w-5" />
      <span className="hidden sm:inline">{action}</span>
      <span className="sm:hidden">{shortAction}</span>
    </button>
  </div>
);

export const Stat = ({ label, value, note }) => (
  <div className="bg-card border border-border-color rounded-xl p-4">
    <p className="text-sm text-text-muted">{label}</p>
    <p className="mt-1 font-display text-xl sm:text-2xl font-bold text-text-primary">{value}</p>
    {note && <p className="mt-1 text-sm text-text-muted">{note}</p>}
  </div>
);

export const LoadError = ({ message, onRetry }) => (
  <div role="alert" className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-error-500/50 p-4 text-error-500">
    <span>{message}</span>
    <button onClick={onRetry} className="shrink-0 py-2 font-semibold underline">Réessayer</button>
  </div>
);

export const SearchInput = ({ label, value, onChange }) => (
  <div className="relative">
    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-muted pointer-events-none" />
    <input
      type="search"
      aria-label={label}
      placeholder={`${label}...`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full pl-12 pr-4 py-3 bg-background-secondary border border-border-color rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30"
    />
  </div>
);

export const EmptyState = ({ icon: Icon, children }) => (
  <div className="bg-card border border-border-color rounded-xl p-8 text-center text-text-muted">
    <Icon className="h-10 w-10 mx-auto mb-3 opacity-50" />
    {children}
  </div>
);
