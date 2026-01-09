import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Coffee,
  Calendar,
  Users,
  Star,
  MapPin,
  Phone,
  Mail,
  Facebook,
  Instagram,
  Twitter,
  Clock,
  Wifi,
  Printer,
  Monitor,
  Coffee as CoffeeIcon,
  Utensils,
  DollarSign,
  TrendingUp,
  Target,
  Zap
} from 'lucide-react';
import styles from '../styles/DesignSystem.module.css';

const PublicHome = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    subject: 'Information'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simuler l'envoi du formulaire
    alert('Merci pour votre message ! Nous vous répondrons rapidement.');
    setFormData({ name: '', email: '', phone: '', message: '', subject: 'Information' });
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    // Simuler l'envoi du formulaire de contact
    alert('Formulaire de contact envoyé avec succès !');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-500 via-primary-600 to-primary-700">
      {/* Header */}
      <header className={`${styles.glassCard} border-0 shadow-2xl`}>
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="h-12 w-12 bg-gradient-to-r from-text-accent to-primary-500 rounded-xl flex items-center justify-center">
                <MapPin className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className={`${styles.textH2} text-white mb-0`}>Loft Work Lounge</h1>
                <p className="text-white/80 text-sm">Espace de coworking professionnel</p>
              </div>
            </div>
            
            <div className="hidden md:flex items-center space-x-6">
              <div className="flex items-center space-x-2 text-white">
                <Clock className="h-4 w-4" />
                <span className="text-sm">7h - 22h</span>
              </div>
              <div className="flex items-center space-x-2 text-white">
                <MapPin className="h-4 w-4" />
                <span className="text-sm">Casablanca, Maroc</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/login')}
              className={`${styles.gradientButton} px-6 py-2 font-semibold`}
            >
              <Zap className="h-4 w-4" />
              <span>Accès Staff</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className={`${styles.textH1} text-white mb-6`}>
              Transformez votre espace de travail
            </h1>
            <p className={`${styles.textBody} text-white/90 mb-8`}>
              Découvrez un espace de coworking moderne et professionnel, 
              parfait pour booster votre productivité et développer votre réseau.
            </p>
            
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="flex items-center space-x-3 bg-white/10 backdrop-blur-md p-4 rounded-lg">
                <Wifi className="h-6 w-6 text-white" />
                <div>
                  <p className="text-white font-semibold">WiFi Haut Débit</p>
                  <p className="text-white/70 text-sm">Fibre optique</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 bg-white/10 backdrop-blur-md p-4 rounded-lg">
                <CoffeeIcon className="h-6 w-6 text-white" />
                <div>
                  <p className="text-white font-semibold">Café Gratuit</p>
                  <p className="text-white/70 text-sm">Toute la journée</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 bg-white/10 backdrop-blur-md p-4 rounded-lg">
                <Printer className="h-6 w-6 text-white" />
                <div>
                  <p className="text-white font-semibold">Impression</p>
                  <p className="text-white/70 text-sm">Gratuite</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 bg-white/10 backdrop-blur-md p-4 rounded-lg">
                <Monitor className="h-6 w-6 text-white" />
                <div>
                  <p className="text-white font-semibold">Espaces Équipés</p>
                  <p className="text-white/70 text-sm">Bureaux, salles</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => navigate('/login')}
                className={`${styles.gradientButton} px-8 py-3 font-semibold text-lg`}
              >
                <Calendar className="h-5 w-5" />
                <span>Réserver Maintenant</span>
              </button>
              <button
                onClick={() => document.getElementById('contact').scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-3 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-all duration-300 font-semibold"
              >
                <Phone className="h-5 w-5 inline mr-2" />
                Nous Contacter
              </button>
            </div>
          </div>

          <div className="relative">
            <div className={`${styles.glassCard} p-8`}>
              <img 
                src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=600&fit=crop" 
                alt="Coworking Space"
                className="w-full h-64 object-cover rounded-lg mb-6"
              />
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-white">50+</p>
                  <p className="text-white/70 text-sm">Postes de travail</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">24/7</p>
                  <p className="text-white/70 text-sm">Accès sécurisé</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">100%</p>
                  <p className="text-white/70 text-sm">Satisfait</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className={`${styles.textH2} text-white mb-4`}>Nos Services</h2>
          <p className={`${styles.textBody} text-white/80`}>
            Des espaces adaptés à tous vos besoins professionnels
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Half-Day */}
          <div className={`${styles.glassCard} p-8 text-center`}>
            <div className="h-16 w-16 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center mx-auto mb-6">
              <Calendar className="h-8 w-8 text-blue-400" />
            </div>
            <h3 className={`${styles.textH3} mb-4`}>Demi-Journée</h3>
            <div className="space-y-2 mb-6">
              <div className="flex justify-between">
                <span className="text-white/80">Early Bird (8h-13h)</span>
                <span className="font-semibold text-white">15 MAD</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/80">Après-midi (13h-18h)</span>
                <span className="font-semibold text-white">20 MAD</span>
              </div>
            </div>
            <ul className="text-left space-y-2 text-white/70 text-sm">
              <li>✓ Accès WiFi haut débit</li>
              <li>✓ Café et boissons</li>
              <li>✓ Espace de travail calme</li>
              <li>✓ Impression gratuite</li>
            </ul>
          </div>

          {/* Full-Day */}
          <div className={`${styles.glassCard} p-8 text-center`}>
            <div className="h-16 w-16 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl flex items-center justify-center mx-auto mb-6">
              <Users className="h-8 w-8 text-green-400" />
            </div>
            <h3 className={`${styles.textH3} mb-4`}>Journée Complète</h3>
            <div className="space-y-2 mb-6">
              <div className="flex justify-between">
                <span className="text-white/80">Regular</span>
                <span className="font-semibold text-white">40 MAD</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/80">Premium</span>
                <span className="font-semibold text-white">50 MAD</span>
              </div>
            </div>
            <ul className="text-left space-y-2 text-white/70 text-sm">
              <li>✓ Accès illimité</li>
              <li>✓ Espace détente</li>
              <li>✓ Salle de réunion</li>
              <li>✓ Priorité d'accès</li>
            </ul>
          </div>

          {/* Coffee Shop */}
          <div className={`${styles.glassCard} p-8 text-center`}>
            <div className="h-16 w-16 bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-xl flex items-center justify-center mx-auto mb-6">
              <Utensils className="h-8 w-8 text-orange-400" />
            </div>
            <h3 className={`${styles.textH3} mb-4`}>Coffee Shop</h3>
            <div className="space-y-2 mb-6">
              <div className="flex justify-between">
                <span className="text-white/80">Café Expresso</span>
                <span className="font-semibold text-white">4 MAD</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/80">Snacks & Pâtisseries</span>
                <span className="font-semibold text-white">2-8 MAD</span>
              </div>
            </div>
            <ul className="text-left space-y-2 text-white/70 text-sm">
              <li>✓ Produits de qualité</li>
              <li>✓ Service rapide</li>
              <li>✓ Espace détente</li>
              <li>✓ Ouvert à tous</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className={`${styles.glassCard} p-8 text-center`}>
            <div className="h-12 w-12 bg-gradient-to-r from-text-accent to-primary-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <p className="text-3xl font-bold text-white mb-2">95%</p>
            <p className="text-white/70">Taux de satisfaction</p>
          </div>
          
          <div className={`${styles.glassCard} p-8 text-center`}>
            <div className="h-12 w-12 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Users className="h-6 w-6 text-blue-400" />
            </div>
            <p className="text-3xl font-bold text-white mb-2">200+</p>
            <p className="text-white/70">Clients satisfaits</p>
          </div>
          
          <div className={`${styles.glassCard} p-8 text-center`}>
            <div className="h-12 w-12 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Target className="h-6 w-6 text-green-400" />
            </div>
            <p className="text-3xl font-bold text-white mb-2">50+</p>
            <p className="text-white/70">Postes disponibles</p>
          </div>
          
          <div className={`${styles.glassCard} p-8 text-center`}>
            <div className="h-12 w-12 bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Star className="h-6 w-6 text-orange-400" />
            </div>
            <p className="text-3xl font-bold text-white mb-2">4.8/5</p>
            <p className="text-white/70">Note moyenne</p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h2 className={`${styles.textH2} text-white mb-6`}>Contactez-nous</h2>
            <p className={`${styles.textBody} text-white/80 mb-8`}>
              Pour toute question ou demande d'information, notre équipe est à votre écoute.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-center space-x-4 bg-white/10 backdrop-blur-md p-4 rounded-lg">
                <div className="h-12 w-12 bg-gradient-to-r from-text-accent to-primary-500 rounded-xl flex items-center justify-center">
                  <MapPin className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-white font-semibold">Adresse</p>
                  <p className="text-white/70">Casablanca, Maroc</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4 bg-white/10 backdrop-blur-md p-4 rounded-lg">
                <div className="h-12 w-12 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl flex items-center justify-center">
                  <Phone className="h-6 w-6 text-blue-400" />
                </div>
                <div>
                  <p className="text-white font-semibold">Téléphone</p>
                  <p className="text-white/70">+212 6 XX XX XX XX</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4 bg-white/10 backdrop-blur-md p-4 rounded-lg">
                <div className="h-12 w-12 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl flex items-center justify-center">
                  <Mail className="h-6 w-6 text-green-400" />
                </div>
                <div>
                  <p className="text-white font-semibold">Email</p>
                  <p className="text-white/70">contact@loftworklounge.ma</p>
                </div>
              </div>
            </div>

            <div className="flex space-x-4 mt-8">
              <a href="#" className="h-12 w-12 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-all">
                <Facebook className="h-6 w-6 text-white" />
              </a>
              <a href="#" className="h-12 w-12 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-all">
                <Instagram className="h-6 w-6 text-white" />
              </a>
              <a href="#" className="h-12 w-12 bg-white/10 rounded-lg flex items-center justify-center hover:bg-white/20 transition-all">
                <Twitter className="h-6 w-6 text-white" />
              </a>
            </div>
          </div>

          <div className={`${styles.glassCard} p-8`}>
            <h3 className={`${styles.textH3} mb-6`}>Formulaire de Contact</h3>
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Votre nom"
                  className={`${styles.modernInput}`}
                  required
                />
                <input
                  type="email"
                  placeholder="Votre email"
                  className={`${styles.modernInput}`}
                  required
                />
              </div>
              <input
                type="tel"
                placeholder="Votre téléphone"
                className={`${styles.modernInput}`}
              />
              <select className={`${styles.modernSelect}`}>
                <option value="">Sujet de votre message</option>
                <option value="reservation">Réservation</option>
                <option value="information">Information</option>
                <option value="partenariat">Partenariat</option>
                <option value="autre">Autre</option>
              </select>
              <textarea
                placeholder="Votre message"
                rows="5"
                className={`${styles.modernInput}`}
                required
              ></textarea>
              <button
                type="submit"
                className={`${styles.gradientButton} w-full py-3 font-semibold`}
              >
                <Send className="h-5 w-5" />
                <span>Envoyer le message</span>
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={`${styles.glassCard} border-0 shadow-2xl`}>
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h4 className={`${styles.textH3} text-white mb-4`}>Loft Work Lounge</h4>
              <p className={`${styles.textBody} text-white/80`}>
                Votre espace de coworking professionnel à Casablanca. 
                Productivité, confort et networking.
              </p>
            </div>
            
            <div>
              <h4 className={`${styles.textH3} text-white mb-4`}>Horaires</h4>
              <div className="space-y-2 text-white/70">
                <p>Lundi - Vendredi: 7h - 22h</p>
                <p>Samedi: 9h - 19h</p>
                <p>Dimanche: Fermé</p>
              </div>
            </div>
            
            <div>
              <h4 className={`${styles.textH3} text-white mb-4`}>Newsletter</h4>
              <p className={`${styles.textBody} text-white/80 mb-4`}>
                Recevez nos actualités et promotions.
              </p>
              <div className="flex">
                <input
                  type="email"
                  placeholder="Votre email"
                  className={`${styles.modernInput} flex-1 rounded-r-none`}
                />
                <button className={`${styles.gradientButton} rounded-l-none`}>
                  <Mail className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
          
          <div className="border-t border-white/20 mt-8 pt-8 text-center text-white/60">
            <p>© 2024 Loft Work Lounge. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicHome;