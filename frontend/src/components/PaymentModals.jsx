import React, { useState } from 'react';
import { Banknote, CheckCircle, CreditCard, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { clientService } from '../services/clientService';
import { formatDH } from '../utils/format';

// Checkout Modal Component
export const CheckoutModal = ({ 
  total, 
  checkoutData, 
  setCheckoutData, 
  calculateChange, 
  onConfirm, 
  onCancel, 
  loading 
}) => {
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-card border border-border-color rounded-xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-text-primary">Paiement</h2>
          <button onClick={onCancel} aria-label="Fermer" className="h-11 w-11 -mr-3 flex items-center justify-center rounded-lg text-text-muted hover:text-text-primary">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 mb-6">
          <div className="bg-background-secondary border border-border-color rounded-lg p-4">
            <div className="flex justify-between items-baseline text-text-muted mb-4">
              <span>Total à payer</span>
              <span className="font-display text-2xl font-bold text-primary-400">{formatDH(total)}</span>
            </div>
            <div className="flex justify-between items-center font-semibold">
              <label htmlFor="amount-paid">Montant reçu</label>
              <input
                id="amount-paid"
                type="number"
                inputMode="decimal"
                step="0.01"
                value={checkoutData.amountPaid}
                onChange={(e) => setCheckoutData({...checkoutData, amountPaid: parseFloat(e.target.value) || 0})}
                className="w-32 text-right text-lg bg-background-card border border-border-color rounded-lg px-3 py-2 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div className="flex justify-between text-green-400 mt-2 pt-2 border-t border-border-color">
              <span>Monnaie</span>
              <span>{formatDH(calculateChange())}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Méthode de paiement</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setCheckoutData({...checkoutData, paymentMethod: 'cash'})}
                className={`p-3 rounded-lg border transition-colors ${
                  checkoutData.paymentMethod === 'cash' 
                    ? 'border-primary-500/50 bg-primary-500/10 text-primary-400' 
                    : 'border-border-color text-text-muted hover:text-text-primary'
                }`}
              >
                <Banknote className="h-5 w-5 mx-auto mb-1" />
                <span className="text-xs">Espèces</span>
              </button>
              <button
                onClick={() => setCheckoutData({...checkoutData, paymentMethod: 'card'})}
                className={`p-3 rounded-lg border transition-colors ${
                  checkoutData.paymentMethod === 'card' 
                    ? 'border-primary-500/50 bg-primary-500/10 text-primary-400' 
                    : 'border-border-color text-text-muted hover:text-text-primary'
                }`}
              >
                <CreditCard className="h-5 w-5 mx-auto mb-1" />
                <span className="text-xs">Carte</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-3 bg-background-secondary border border-border-color text-text-primary rounded-lg hover:bg-background-card transition-colors"
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            disabled={loading || checkoutData.amountPaid < total}
            className="flex-1 px-4 py-3 bg-primary-500 text-background-primary font-semibold rounded-lg hover:bg-primary-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Traitement...' : 'Confirmer'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Client Form Modal Component
// Avec `client`, la fenêtre modifie ce client ; sinon elle en crée un
export const ClientFormModal = ({ client: existing, onSave, onCancel }) => {
  const [clientData, setClientData] = useState({
    name: existing?.name || '',
    phone: existing?.phone || '',
    email: existing?.email || '',
    notes: existing?.notes || ''
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const { client } = existing
        ? await clientService.updateClient(existing.id, clientData)
        : await clientService.createClient(clientData);
      onSave(client);
    } catch (error) {
      toast.error(error.message);
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-card border border-border-color rounded-xl p-6 w-full max-w-md">
        <h2 className="text-lg font-semibold text-text-primary mb-4">{existing ? 'Modifier le client' : 'Nouveau client'}</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="client-name" className="block text-sm font-medium text-text-muted mb-2">Nom</label>
            <input
              id="client-name"
              type="text"
              value={clientData.name}
              onChange={(e) => setClientData({...clientData, name: e.target.value})}
              className="w-full px-3 py-2 bg-background-card border border-border-color rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>
          
          <div>
            <label htmlFor="client-phone" className="block text-sm font-medium text-text-muted mb-2">Téléphone</label>
            <input
              id="client-phone"
              type="tel"
              value={clientData.phone}
              onChange={(e) => setClientData({...clientData, phone: e.target.value})}
              className="w-full px-3 py-2 bg-background-card border border-border-color rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          
          <div>
            <label htmlFor="client-email" className="block text-sm font-medium text-text-muted mb-2">Email</label>
            <input
              id="client-email"
              type="email"
              value={clientData.email}
              onChange={(e) => setClientData({...clientData, email: e.target.value})}
              className="w-full px-3 py-2 bg-background-card border border-border-color rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          
          <div>
            <label htmlFor="client-notes" className="block text-sm font-medium text-text-muted mb-2">Notes</label>
            <textarea
              id="client-notes"
              value={clientData.notes}
              onChange={(e) => setClientData({...clientData, notes: e.target.value})}
              className="w-full px-3 py-2 bg-background-card border border-border-color rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows="3"
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-3 bg-background-secondary border border-border-color text-text-primary rounded-lg hover:bg-background-card transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-4 py-3 bg-primary-500 text-background-primary font-semibold rounded-lg hover:bg-primary-400 transition-colors"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Receipt Modal Component
export const ReceiptModal = ({ receipt, onClose, title = 'Vente réussie' }) => {
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-card border border-border-color rounded-xl p-6 w-full max-w-md">
        <div className="text-center mb-4">
          <CheckCircle className="h-12 w-12 text-green-400 mx-auto mb-2" />
          <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
        </div>
        
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-text-muted">Total</span>
            <span>{formatDH(receipt.total)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">Payé</span>
            <span>{formatDH(receipt.amountPaid)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">Monnaie</span>
            <span className="text-green-400">{formatDH(receipt.changeAmount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-text-muted">Méthode</span>
            <span>{receipt.paymentMethod === 'cash' ? 'Espèces' : 'Carte'}</span>
          </div>
        </div>
        
        <button
          onClick={onClose}
          className="w-full mt-6 px-4 py-3 bg-primary-500 text-background-primary font-semibold rounded-lg hover:bg-primary-400 transition-colors"
        >
          Fermer
        </button>
      </div>
    </div>
  );
};
