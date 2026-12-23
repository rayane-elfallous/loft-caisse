/**
 * Carte des boissons, identique à la page menu.html du site Loft Work Lounge.
 * [nom, prix] pour un prix unique, [nom, prix M, prix L] pour deux tailles.
 */
const menu = {
  Coffee: [
    ['Espresso', 10],
    ['Espresso aromatisé', 15],
    ['Double Espresso', 15],
    ['Americano', 7, 10]
  ],
  Latte: [
    ['Latte', 13, 17],
    ['Latte Caramel', 15, 20],
    ['Latte Noisette', 15, 20],
    ['Latte Chocolat', 15, 20]
  ],
  Matcha: [
    ['Matcha', 15, 20],
    ['Matcha Caramel', 17, 22],
    ['Matcha Noisette', 17, 22],
    ['Matcha Chocolat', 17, 22],
    ['Matcha Blueberry', 17, 22],
    ['Matcha Framboise', 17, 22]
  ],
  Autre: [
    ['Infusions', 5],
    ['Italian Soda', 8],
    ['Monster Energy 50cl', 25],
    ['Redbull 25cl', 20],
    ['Redbull Zero 25cl', 25],
    ['Soda 25cl', 8],
    ['Soda 33cl', 13],
    ['Eau 33cl', 4],
    ['Eau 50cl', 6]
  ]
};

// Chaque taille est un produit : « Latte (M) » et « Latte (L) » ont leur prix et leurs statistiques.
// stock: null = stock non suivi, à renseigner plus tard pour les canettes et les bouteilles.
module.exports = Object.entries(menu).flatMap(([category, drinks]) =>
  drinks.flatMap(([name, price, priceLarge]) =>
    priceLarge
      ? [
          { name: `${name} (M)`, price, category, stock: null },
          { name: `${name} (L)`, price: priceLarge, category, stock: null }
        ]
      : [{ name, price, category, stock: null }]
  )
);
