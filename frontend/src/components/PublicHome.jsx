import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Coffee, Instagram, Mail, MapPin, Printer, Snowflake, Sun, Wifi } from 'lucide-react';

// Mêmes informations que le site public de Loft Work Lounge
const EMAIL = 'loftworklounge@gmail.com';
const MAP_URL = 'https://maps.app.goo.gl/DL3zuLth1PDS33hZA';
const INSTAGRAM_URL = 'https://www.instagram.com/loft.worklounge';

const SERVICES = [
  { icon: Wifi, title: 'Wi-Fi 200 Mbps', detail: 'Fibre optique' },
  { icon: Snowflake, title: 'Climatisation', detail: 'Toute l\'année' },
  { icon: Sun, title: 'Lumière naturelle', detail: 'Espace silencieux' },
  { icon: Printer, title: 'Imprimante et scanner', detail: 'Payant selon usage' },
  { icon: Coffee, title: 'Café et boissons', detail: 'En supplément' },
  { icon: Clock, title: 'Tous les jours', detail: 'De 9h à 23h' }
];

const RATES = [
  { title: 'Demi-journée', detail: '5 heures', price: 20 },
  { title: 'Journée complète', detail: 'De 9h à 23h', price: 30 }
];

const buttonClass = 'inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold transition-colors';

const PublicHome = () => (
  <div className="min-h-screen bg-background-primary text-text-primary">
    <header className="border-b border-border-color bg-background-secondary">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
        <img src="/loft-logo.png" alt="Loft Work Lounge" className="h-12 w-auto" />
        <Link to="/login" className={`${buttonClass} bg-primary-500 hover:bg-primary-400 text-background-primary`}>
          Accès staff
        </Link>
      </div>
    </header>

    <main className="max-w-6xl mx-auto px-4">
      <section className="py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div>
          <h1 className="font-display text-4xl lg:text-5xl font-bold">Loft Work Lounge</h1>
          <p className="mt-4 text-lg text-text-secondary">
            Un espace de coworking calme et lumineux au cœur de Fès, pour les étudiants, les freelances
            et les professionnels.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <a href={`mailto:${EMAIL}`} className={`${buttonClass} bg-primary-500 hover:bg-primary-400 text-background-primary`}>
              <Mail className="h-5 w-5" />
              Nous écrire
            </a>
            <a
              href={MAP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonClass} border border-border-color hover:border-primary-500`}
            >
              <MapPin className="h-5 w-5" />
              Nous localiser
            </a>
          </div>
        </div>
        <img
          src="/loft-espace.jpg"
          alt="L'espace de travail de Loft Work Lounge"
          className="w-full aspect-[4/3] object-cover rounded-xl border border-border-color"
        />
      </section>

      <section className="pb-12 lg:pb-16">
        <h2 className="font-display text-2xl font-bold mb-5">Sur place</h2>
        <ul className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {SERVICES.map(({ icon: Icon, title, detail }) => (
            <li key={title} className="bg-card border border-border-color rounded-xl p-4 sm:p-5">
              <Icon className="h-6 w-6 text-primary-400" />
              <p className="mt-3 font-semibold">{title}</p>
              <p className="text-sm text-text-muted">{detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="pb-12 lg:pb-20">
        <h2 className="font-display text-2xl font-bold mb-5">Tarifs</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {RATES.map(({ title, detail, price }) => (
            <div key={title} className="flex items-center justify-between gap-4 bg-card border border-border-color rounded-xl p-5 sm:p-6">
              <div>
                <p className="text-lg font-semibold">{title}</p>
                <p className="text-text-muted">{detail}</p>
              </div>
              <p className="shrink-0 font-display text-3xl font-bold text-primary-400">{price} DH</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-text-muted">Les boissons ne sont pas incluses.</p>
      </section>
    </main>

    <footer className="border-t border-border-color bg-background-secondary">
      <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-text-muted">
        <p>1 avenue Prince Héritier, Fès 30010, Maroc</p>
        <a href={`mailto:${EMAIL}`} className="hover:text-text-primary">{EMAIL}</a>
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 hover:text-text-primary"
        >
          <Instagram className="h-5 w-5" />
          Instagram
        </a>
        <p>© {new Date().getFullYear()} Loft Work Lounge</p>
      </div>
    </footer>
  </div>
);

export default PublicHome;
