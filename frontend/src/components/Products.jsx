import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { EyeOff, Package, PackagePlus, Pencil } from 'lucide-react';
import { productAPI } from '../services/api';
import { menuRank, productIcon } from '../utils/menu';
import Modal from './Modal';
import { EmptyState, LoadError, PageHeader, SearchInput, Stat } from './PageParts';

const LOW_STOCK = 10;
const HIDDEN = 'Retirés';
const errorText = (error, fallback) => error.response?.data?.error || fallback;

const inputClass =
  'w-full px-4 py-3 bg-background-secondary border border-border-color rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30';

const StockLabel = ({ stock }) => {
  if (stock === null) return <span className="text-text-muted">Non suivi</span>;
  if (stock === 0) return <span className="font-medium text-red-400">Épuisé</span>;
  return (
    <span className={stock < LOW_STOCK ? 'font-medium text-yellow-400' : 'text-text-muted'}>
      Stock : {stock}
    </span>
  );
};

const ProductForm = ({ product, categories, onSaved, onClose }) => {
  const [name, setName] = useState(product?.name || '');
  const [price, setPrice] = useState(product ? String(Number(product.price)) : '');
  const [category, setCategory] = useState(product?.category || '');
  const [tracked, setTracked] = useState(product ? product.stock !== null : false);
  const [stock, setStock] = useState(product?.stock ?? 0);
  const [saving, setSaving] = useState(false);

  const save = async (request, message) => {
    if (saving) return;
    setSaving(true);
    try {
      await request();
      toast.success(message);
      onSaved();
    } catch (error) {
      toast.error(errorText(error, "Erreur lors de l'enregistrement"));
      setSaving(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = { name: name.trim(), price: Number(price), category: category.trim() };
    const newStock = tracked ? Number(stock) : null;
    // Le stock n'est envoyé que s'il a été modifié : une vente a pu le changer entre-temps
    if (!product || newStock !== product.stock) data.stock = newStock;
    save(
      () => (product ? productAPI.update(product.id, data) : productAPI.create(data)),
      product ? 'Produit modifié' : 'Produit ajouté'
    );
  };

  return (
    <Modal title={product ? 'Modifier le produit' : 'Nouveau produit'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="product-name" className="block text-sm font-medium text-text-muted mb-2">Nom</label>
          <input
            id="product-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            minLength={2}
            maxLength={100}
            required
            className={inputClass}
          />
          {!product && (
            <p className="mt-1 text-xs text-text-muted">
              Pour deux tailles, créez « Latte (M) » et « Latte (L) » : la caisse les regroupe.
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="product-price" className="block text-sm font-medium text-text-muted mb-2">Prix (DH)</label>
            <input
              id="product-price"
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="product-category" className="block text-sm font-medium text-text-muted mb-2">Catégorie</label>
            <input
              id="product-category"
              list="product-categories"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              maxLength={50}
              required
              className={inputClass}
            />
            <datalist id="product-categories">
              {categories.map(value => <option key={value} value={value} />)}
            </datalist>
          </div>
        </div>

        <label className="flex items-center gap-3 min-h-[2.75rem] cursor-pointer">
          <input
            type="checkbox"
            checked={tracked}
            onChange={(e) => setTracked(e.target.checked)}
            className="h-5 w-5 rounded border-border-color bg-background-secondary text-primary-500 focus:ring-primary-500"
          />
          <span>
            Suivre le stock
            <span className="block text-xs text-text-muted">Utile pour les canettes et les bouteilles</span>
          </span>
        </label>

        {tracked && (
          <div>
            <label htmlFor="product-stock" className="block text-sm font-medium text-text-muted mb-2">
              Quantité en stock
            </label>
            <input
              id="product-stock"
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
              className={inputClass}
            />
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full py-4 rounded-lg bg-primary-500 hover:bg-primary-400 text-background-primary font-semibold transition-colors disabled:opacity-40"
        >
          Enregistrer
        </button>

        {product && (
          <button
            type="button"
            disabled={saving}
            onClick={() => save(
              () => productAPI.setAvailable(product.id, !product.is_available),
              product.is_available ? 'Produit retiré de la vente' : 'Produit remis en vente'
            )}
            className="w-full py-3 rounded-lg border border-border-color text-text-muted hover:text-text-primary hover:border-primary-500 transition-colors disabled:opacity-40"
          >
            {product.is_available ? 'Retirer de la vente' : 'Remettre en vente'}
          </button>
        )}
      </form>
    </Modal>
  );
};

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Tous');
  const [form, setForm] = useState(null); // { product } pour modifier, {} pour créer

  const load = useCallback(async () => {
    try {
      const data = await productAPI.getAll();
      setProducts(data.products);
      setLoadError(null);
    } catch (error) {
      setLoadError(errorText(error, 'Erreur lors du chargement des produits'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const closeForm = useCallback(() => setForm(null), []);

  const onSale = products.filter(product => product.is_available);
  const hidden = products.filter(product => !product.is_available);
  const tracked = onSale.filter(product => product.stock !== null);
  const categories = [...new Set(onSale.map(product => product.category).filter(Boolean))]
    .sort((a, b) => menuRank(a) - menuRank(b));
  const filters = ['Tous', ...categories, ...(hidden.length > 0 ? [HIDDEN] : [])];
  const activeFilter = filters.includes(filter) ? filter : 'Tous';

  const query = search.trim().toLowerCase();
  const shown = (activeFilter === HIDDEN ? hidden : onSale)
    .filter(product => ['Tous', HIDDEN].includes(activeFilter) || product.category === activeFilter)
    .filter(product => product.name.toLowerCase().includes(query))
    .sort((a, b) => menuRank(a.category) - menuRank(b.category) || a.id - b.id);

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Produits"
        subtitle="Carte, prix et stock de la caisse"
        icon={PackagePlus}
        action="Nouveau produit"
        shortAction="Nouveau"
        onAction={() => setForm({})}
      />

      {loadError && <LoadError message={loadError} onRetry={load} />}

      <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6">
        <Stat label="En vente" value={onSale.length} />
        <Stat label="Stock bas" value={tracked.filter(p => p.stock > 0 && p.stock < LOW_STOCK).length} />
        <Stat label="Épuisés" value={tracked.filter(p => p.stock === 0).length} />
      </div>

      <div className="space-y-4 mb-4">
        <SearchInput label="Rechercher un produit" value={search} onChange={setSearch} />
        <div className="flex flex-wrap gap-2">
          {filters.map(value => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              aria-pressed={activeFilter === value}
              className={`px-4 py-2.5 rounded-full text-sm font-medium border transition-colors ${
                activeFilter === value
                  ? 'bg-primary-500 border-primary-500 text-background-primary'
                  : 'border-border-color text-text-muted hover:text-text-primary hover:border-primary-500'
              }`}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-56 bg-card rounded-xl animate-pulse" />
      ) : shown.length === 0 ? (
        !loadError && (
          <EmptyState icon={Package}>
            <p>{products.length === 0 ? 'Aucun produit enregistré' : 'Aucun produit trouvé'}</p>
          </EmptyState>
        )
      ) : (
        <ul className="bg-card border border-border-color rounded-xl divide-y divide-border-color overflow-hidden">
          {shown.map(product => {
            const Icon = product.is_available ? productIcon(product) : EyeOff;
            return (
              <li key={product.id}>
                <button
                  onClick={() => setForm({ product })}
                  aria-label={`Modifier ${product.name}`}
                  className="group w-full flex items-center gap-4 px-4 py-3 text-left hover:bg-background-secondary transition-colors"
                >
                  <span className="h-10 w-10 shrink-0 flex items-center justify-center rounded-lg bg-background-secondary text-primary-400">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-medium text-text-primary truncate">{product.name}</span>
                    <span className="block text-sm">
                      <span className="text-text-muted">{product.category || 'Sans catégorie'} · </span>
                      <StockLabel stock={product.stock} />
                    </span>
                  </span>
                  <span className="shrink-0 font-bold text-primary-400">
                    {Number(product.price).toLocaleString('fr-FR')} DH
                  </span>
                  <Pencil className="h-4 w-4 shrink-0 text-text-muted group-hover:text-primary-400" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {form && (
        <ProductForm
          product={form.product}
          categories={categories}
          onSaved={() => {
            setForm(null);
            load();
          }}
          onClose={closeForm}
        />
      )}
    </div>
  );
};

export default Products;
