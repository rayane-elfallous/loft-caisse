import { Coffee, Croissant, CupSoda, Droplets, Leaf, Package, Zap } from 'lucide-react';

// Icône d'un produit sans photo
export const productIcon = ({ name, category }) => {
  if (/^eau\b/i.test(name)) return Droplets;
  if (/monster|red ?bull/i.test(name)) return Zap;
  if (/soda/i.test(name)) return CupSoda;
  if (/matcha|infusion/i.test(name)) return Leaf;
  if (/viennois|pâtiss/i.test(category || '')) return Croissant;
  if (/coffee|latte|boisson|café/i.test(category || '')) return Coffee;
  return Package;
};

// Ordre de la carte du site ; une nouvelle catégorie s'ajoute à la fin
const MENU_ORDER = ['Coffee', 'Latte', 'Matcha', 'Autre'];
export const menuRank = (category) => {
  const rank = MENU_ORDER.indexOf(category);
  return rank === -1 ? MENU_ORDER.length : rank;
};
