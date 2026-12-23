import React, { useEffect } from 'react';
import { X } from 'lucide-react';

const Modal = ({ title, onClose, children }) => {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="bg-card border border-border-color rounded-xl p-6 w-full max-w-md max-h-full overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-semibold text-text-primary truncate">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="h-11 w-11 -mr-3 shrink-0 flex items-center justify-center rounded-lg text-text-muted hover:text-text-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
