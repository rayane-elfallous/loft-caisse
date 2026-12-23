const request = require('supertest');
const app = require('../src/server');
const { generateToken } = require('../src/config/auth');
const { User, Client, Product, Sale } = require('../src/models');

const DAY = 24 * 60 * 60 * 1000;
let token;
let client;

const api = (method, url, body) =>
  request(app)[method](`/api${url}`).set('Authorization', `Bearer ${token}`).send(body);

const sell = (productId, quantity, amountPaid) =>
  api('post', '/sales/pos', { items: [{ productId, quantity }], paymentMethod: 'cash', amountPaid });

const report = async () => {
  const startDate = new Date(Date.now() - DAY).toISOString();
  const endDate = new Date(Date.now() + DAY).toISOString();
  const { body } = await api('get', `/statistics/report?startDate=${startDate}&endDate=${endDate}`);
  return body.report;
};

const statuses = (responses) => responses.map(({ status }) => status).sort();

beforeEach(async () => {
  const user = await User.create({ email: 'caisse@example.com', password_hash: 'x', name: 'Caisse', role: 'admin' });
  token = generateToken(user);
  client = await Client.create({ name: 'Client test' });
});

describe('Vente au comptoir', () => {
  it('calcule le total et la monnaie, et retire le stock', async () => {
    const product = await Product.create({ name: 'Soda', price: 12.5, stock: 5 });

    const { status, body } = await sell(product.id, 2, 50);

    expect(status).toBe(201);
    expect(body).toMatchObject({ total: 25, changeAmount: 25 });
    expect((await product.reload()).stock).toBe(3);
  });

  it('refuse un paiement insuffisant sans toucher au stock', async () => {
    const product = await Product.create({ name: 'Soda', price: 10, stock: 5 });

    expect((await sell(product.id, 1, 9)).status).toBe(400);
    expect((await product.reload()).stock).toBe(5);
    expect(await Sale.count()).toBe(0);
  });

  it('ne vend pas deux fois le dernier article', async () => {
    const product = await Product.create({ name: 'Soda', price: 10, stock: 1 });

    const responses = await Promise.all([sell(product.id, 1, 10), sell(product.id, 1, 10)]);

    expect(statuses(responses)).toEqual([201, 400]);
    expect((await product.reload()).stock).toBe(0);
  });

  it('ne rembourse jamais plus que la vente', async () => {
    const product = await Product.create({ name: 'Latte', price: 20 });
    const { body } = await sell(product.id, 1, 20);
    const refund = (amount) => api('post', `/sales/${body.saleId}/refund`, { amount, reason: 'Erreur de commande' });

    expect((await refund(15)).status).toBeLessThan(300);
    expect((await refund(10)).status).toBe(400);
    expect((await report()).totals).toMatchObject({ revenue: 5, refunds: 15 });
  });
});

describe('Sessions de coworking', () => {
  const open = (sessionType = 'half_day') => api('post', '/sessions', { clientId: client.id, sessionType });
  const checkout = (id, amountPaid) => api('put', `/sessions/${id}/checkout`, { paymentMethod: 'cash', amountPaid });

  it.each([['half_day', 20], ['full_day', 30]])('facture %s à %i DH', async (type, price) => {
    const { body } = await open(type);
    const { body: paid } = await checkout(body.session.id, 50);

    expect(paid.receipt).toMatchObject({ total: price, changeAmount: 50 - price });
  });

  it('refuse deux sessions ouvertes pour le même client', async () => {
    expect((await open()).status).toBe(201);
    expect((await open()).status).toBe(400);
  });

  it("n'encaisse qu'une fois en cas de double clic", async () => {
    const { body } = await open();

    const responses = await Promise.all([checkout(body.session.id, 20), checkout(body.session.id, 20)]);

    expect(statuses(responses)).toEqual([200, 400]);
    expect(await Sale.count()).toBe(1);
  });
});

describe('Produits et statistiques', () => {
  it('refuse deux produits du même nom, majuscules comprises', async () => {
    expect((await api('post', '/products', { name: 'Matcha', price: 15 })).status).toBe(201);
    expect((await api('post', '/products', { name: 'MATCHA', price: 15 })).status).toBe(400);
  });

  it('garde le prix du jour de la vente quand le prix change', async () => {
    const product = await Product.create({ name: 'Espresso', price: 10 });
    await sell(product.id, 2, 20);
    await api('put', `/products/${product.id}`, { price: 99 });

    const { totals, topProducts } = await report();

    expect(totals.revenue).toBe(20);
    expect(topProducts).toEqual([expect.objectContaining({ name: 'Espresso', quantity: 2, revenue: 20 })]);
  });

  it('exige une connexion', async () => {
    const urls = ['/clients', '/products', '/sessions/active', '/sales', '/statistics/overview'];
    const responses = await Promise.all(urls.map((url) => request(app).get(`/api${url}`)));

    expect(responses.map(({ status }) => status)).toEqual(urls.map(() => 401));
  });
});
