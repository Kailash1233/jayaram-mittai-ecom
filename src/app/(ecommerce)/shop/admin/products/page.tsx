'use client';

// =============================================================================
// JAYARAM MITTAI ADMIN DASHBOARD — PRODUCTS & STOCK
// Wired to the real backend (/admin/products, /admin/products/:id/stock).
// This is the one place that actually changes stock_state — the storefront
// reads it back through GET /api/catalog/products (src/catalog/stock-state.ts
// resolves it on the backend).
// =============================================================================

import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ImagePlus, LoaderCircle, Pencil, Plus, RefreshCw, Search, Sparkles, Trash2, X } from 'lucide-react';
import {
  createAdminProduct,
  deleteAdminProduct,
  listAdminProducts,
  updateAdminProduct,
  updateAdminProductStock,
  uploadAdminProductImage,
  STOCK_STATE_LABELS,
  type AdminProduct,
  type StockAction,
  type StockState,
} from '@/lib/api/adminProducts';
import type { ProductUnitType } from '@/lib/ecommerce/types';
import { ApiError } from '@/lib/api/client';
import { ConfirmDeleteModal, useConfirmDelete } from '@/components/admin/ConfirmDeleteModal';

const SPECIAL_FESTIVAL_SLUG = 'special-combos';

const STATE_STYLES: Record<StockState, string> = {
  in_stock: 'bg-emerald-50 text-emerald-700',
  temporary_hold: 'bg-amber-50 text-amber-700',
  needs_review: 'bg-red-50 text-[#fe0000]',
  scheduled_hold: 'bg-blue-50 text-blue-700',
  permanent_out_of_stock: 'bg-gray-100 text-gray-500',
};

function ImageUploadField({
  value,
  onChange,
  required = false,
}: {
  value: string;
  onChange: (url: string) => void;
  required?: boolean;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const result = await uploadAdminProductImage(file);
      onChange(result.url);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not upload image.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="block text-xs font-bold text-gray-600">
      Product image{required ? ' *' : ''}
      {value ? (
        <div className="mt-2 relative h-32 rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
          <img src={value} alt="Product preview" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/95 text-gray-600 shadow flex items-center justify-center"
            aria-label="Remove image"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : null}
      <label className="mt-2 flex items-center justify-center gap-2 w-full py-2.5 border border-dashed border-gray-300 rounded-xl text-sm text-gray-600 cursor-pointer hover:border-[#fe0000] hover:text-[#fe0000]">
        {uploading ? (
          <LoaderCircle className="w-4 h-4 animate-spin" />
        ) : (
          <ImagePlus className="w-4 h-4" />
        )}
        <span>{uploading ? 'Uploading…' : value ? 'Replace image' : 'Choose image from device'}</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          disabled={uploading}
          onChange={(e) => void upload(e.target.files?.[0])}
        />
      </label>
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}

function StockBadge({ state }: { state: StockState }) {
  return (
    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full whitespace-nowrap ${STATE_STYLES[state]}`}>
      {STOCK_STATE_LABELS[state]}
    </span>
  );
}

function StockActions({
  product,
  onChanged,
}: {
  product: AdminProduct;
  onChanged: (updated: AdminProduct) => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [untilDate, setUntilDate] = useState('');
  const [message, setMessage] = useState(product.customMessage ?? '');
  const [restockQty, setRestockQty] = useState(String(product.stock ?? 10));

  const act = async (action: StockAction, payload: Record<string, unknown> = {}) => {
    setBusy(true);
    setErr(null);
    try {
      const updated = await updateAdminProductStock(product.productId, { action, ...payload } as any);
      onChanged(updated);
      setOpen(false);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Could not update stock.');
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="text-xs font-bold text-[#fe0000] hover:underline"
      >
        Manage stock
      </button>
    );
  }

  return (
    <div className="mt-2 p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-2.5 text-xs">
      {err && <p className="text-red-600 flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5" />{err}</p>}

      {product.stockState !== 'in_stock' && (
        <button
          disabled={busy}
          onClick={() => act('restock', { stock: Number(restockQty) || undefined })}
          className="w-full flex items-center gap-2 disabled:opacity-50"
        >
          <input
            type="number"
            min={0}
            value={restockQty}
            onChange={(e) => setRestockQty(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            className="w-20 px-2 py-1.5 border border-gray-300 rounded-lg"
          />
          <span className="flex-1 text-left font-bold text-emerald-700 hover:underline">Restock → In Stock</span>
        </button>
      )}

      <div className="flex items-center gap-2">
        <input
          type="datetime-local"
          value={untilDate}
          onChange={(e) => setUntilDate(e.target.value)}
          className="flex-1 px-2 py-1.5 border border-gray-300 rounded-lg"
        />
      </div>
      <input
        type="text"
        placeholder="Custom message shown to customers (optional)"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className="w-full px-2 py-1.5 border border-gray-300 rounded-lg"
      />

      <div className="flex flex-wrap gap-2">
        <button
          disabled={busy || product.stockState === 'temporary_hold'}
          onClick={() => act('mark_temporary', { customMessage: message || undefined })}
          className="px-2.5 py-1.5 rounded-lg bg-amber-100 text-amber-800 font-bold disabled:opacity-40"
        >
          Temporary hold (24h)
        </button>
        <button
          disabled={busy || !untilDate}
          onClick={() =>
            act('mark_scheduled', {
              outOfStockUntil: new Date(untilDate).toISOString(),
              customMessage: message || undefined,
            })
          }
          className="px-2.5 py-1.5 rounded-lg bg-blue-100 text-blue-800 font-bold disabled:opacity-40"
          title={!untilDate ? 'Pick a return date/time above first' : undefined}
        >
          Scheduled hold (until date)
        </button>
        <button
          disabled={busy || product.stockState === 'permanent_out_of_stock'}
          onClick={() => act('mark_permanent', { customMessage: message || undefined })}
          className="px-2.5 py-1.5 rounded-lg bg-gray-200 text-gray-700 font-bold disabled:opacity-40"
        >
          Discontinue permanently
        </button>
        <button onClick={() => setOpen(false)} className="px-2.5 py-1.5 rounded-lg text-gray-500 font-bold ml-auto">
          Close
        </button>
      </div>
    </div>
  );
}

function EditProductModal({
  product,
  onClose,
  onSaved,
}: {
  product: AdminProduct;
  onClose: () => void;
  onSaved: (updated: AdminProduct) => void;
}) {
  const isSpecialFestival = product.categorySlug === 'special-combos';
  const [name, setName] = useState(product.name);
  const [price, setPrice] = useState(String(product.price));
  const [originalPrice, setOriginalPrice] = useState(
    product.originalPrice == null ? '' : String(product.originalPrice),
  );
  const [stock, setStock] = useState(String(product.stock ?? ''));
  const [quantity, setQuantity] = useState(
    product.quantity == null ? '' : String(product.quantity),
  );
  const [unitType, setUnitType] = useState<ProductUnitType | ''>(product.unitType ?? '');
  const [description, setDescription] = useState(product.description ?? '');
  const [imageUrl, setImageUrl] = useState(product.images[0] ?? '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const save = async () => {
    setBusy(true);
    setErr(null);
    try {
      const updated = await updateAdminProduct(product.productId, {
        name,
        price: Number(price),
        originalPrice: originalPrice === '' ? null : Number(originalPrice),
        quantity: quantity === '' ? null : Number(quantity),
        unitType: unitType || null,
        stock: stock === '' ? undefined : Number(stock),
        description: description || undefined,
        images:
          imageUrl.trim() === (product.images[0] ?? '')
            ? undefined
            : imageUrl.trim()
              ? [imageUrl.trim()]
              : [],
      });
      onSaved(updated);
      onClose();
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Could not save changes.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">Edit {product.name}</h3>
          <button onClick={onClose}><X className="w-4 h-4 text-gray-400" /></button>
        </div>
        {err && <p className="text-xs text-red-600">{err}</p>}
        <label className="block text-xs font-bold text-gray-600">Name
          <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs font-bold text-gray-600">Price (₹)
            <input type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </label>
          <label className="block text-xs font-bold text-gray-600">Stock qty
            <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </label>
        </div>
        {isSpecialFestival && (
          <label className="block text-xs font-bold text-gray-600">Strike-through Price (₹, optional)
            <input type="number" min={0} step="0.01" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </label>
        )}
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs font-bold text-gray-600">Qty per item
            <input type="number" min={0.001} step={unitType === 'Piece' ? 1 : 0.001} value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder={unitType === 'Piece' ? 'e.g. 1' : 'e.g. 0.5'} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </label>
          <label className="block text-xs font-bold text-gray-600">Unit type
            <select value={unitType} onChange={(e) => setUnitType(e.target.value as ProductUnitType | '')} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
              <option value="">Select unit</option>
              <option value="Ltr">Ltr</option>
              <option value="Kg">Kg</option>
              <option value="Piece">Piece</option>
            </select>
          </label>
        </div>
        <label className="block text-xs font-bold text-gray-600">Description
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
        </label>
        <ImageUploadField value={imageUrl} onChange={setImageUrl} />
        <button
          disabled={busy || !quantity || !Number.isFinite(Number(quantity)) || Number(quantity) <= 0 || !unitType || (unitType === 'Piece' && !Number.isInteger(Number(quantity)))}
          onClick={save}
          className="w-full py-2.5 rounded-xl bg-[#fe0000] hover:bg-[#cc0000] text-white font-bold text-sm disabled:opacity-50"
        >
          {busy ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}

function CreateProductModal({
  onClose,
  onCreated,
  specialFestival = false,
}: {
  onClose: () => void;
  onCreated: (p: AdminProduct) => void;
  specialFestival?: boolean;
}) {
  const [categorySlug, setCategorySlug] = useState(specialFestival ? 'special-combos' : '');
  const [categoryName, setCategoryName] = useState(specialFestival ? 'Special Festival' : '');
  const [productId, setProductId] = useState('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unitType, setUnitType] = useState<ProductUnitType | ''>('');
  const [stock, setStock] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const create = async () => {
    if (
      !quantity ||
      !Number.isFinite(Number(quantity)) ||
      Number(quantity) <= 0 ||
      !unitType ||
      (unitType === 'Piece' && !Number.isInteger(Number(quantity)))
    ) {
      setErr('Enter a valid quantity and select a unit type.');
      return;
    }

    setBusy(true);
    setErr(null);
    try {
      const created = await createAdminProduct({
        categorySlug,
        categoryName: categoryName || undefined,
        productId,
        name,
        description: description || undefined,
        price: Number(price),
        originalPrice: originalPrice === '' ? undefined : Number(originalPrice),
        quantity: Number(quantity),
        unitType,
        stock: stock === '' ? undefined : Number(stock),
        images: imageUrl.trim() ? [imageUrl.trim()] : undefined,
      });
      onCreated(created);
      onClose();
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Could not create product.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">{specialFestival ? 'Add a Special Festival Product' : 'Add a new product'}</h3>
          <button onClick={onClose}><X className="w-4 h-4 text-gray-400" /></button>
        </div>
        {err && <p className="text-xs text-red-600">{err}</p>}
        {specialFestival ? (
          <p className="text-xs text-gray-500">This product will appear in the storefront Special Festival section.</p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <label className="block text-xs font-bold text-gray-600">Category slug
              <input value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} placeholder="desserts" className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
            </label>
            <label className="block text-xs font-bold text-gray-600">Category name (if new)
              <input value={categoryName} onChange={(e) => setCategoryName(e.target.value)} placeholder="Desserts" className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
            </label>
          </div>
        )}
        <label className="block text-xs font-bold text-gray-600">Product slug (unique)
          <input value={productId} onChange={(e) => setProductId(e.target.value)} placeholder="royal-rasamalai" className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
        </label>
        <label className="block text-xs font-bold text-gray-600">Name
          <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs font-bold text-gray-600">Price (₹)
            <input type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </label>
          <label className="block text-xs font-bold text-gray-600">Initial stock
            <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </label>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs font-bold text-gray-600">Qty per item
            <input type="number" min={0.001} step={unitType === 'Piece' ? 1 : 0.001} value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder={unitType === 'Piece' ? 'e.g. 1' : 'e.g. 0.5'} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </label>
          <label className="block text-xs font-bold text-gray-600">Unit type
            <select value={unitType} onChange={(e) => setUnitType(e.target.value as ProductUnitType | '')} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm">
              <option value="">Select unit</option>
              <option value="Ltr">Ltr</option>
              <option value="Kg">Kg</option>
              <option value="Piece">Piece</option>
            </select>
          </label>
        </div>
        {specialFestival && (
          <>
            <label className="block text-xs font-bold text-gray-600">Strike-through Price (₹, optional)
              <input type="number" min={0} step="0.01" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} placeholder="Regular price before discount" className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
            </label>
            <label className="block text-xs font-bold text-gray-600">Description
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
            </label>
            <ImageUploadField
              value={imageUrl}
              onChange={setImageUrl}
              required
            />
          </>
        )}
        {!specialFestival && (
          <ImageUploadField value={imageUrl} onChange={setImageUrl} />
        )}
        <button
          disabled={busy || !categorySlug || !productId || !name || !price || !quantity || !Number.isFinite(Number(quantity)) || Number(quantity) <= 0 || !unitType || (unitType === 'Piece' && !Number.isInteger(Number(quantity))) || (specialFestival && (!description || !imageUrl))}
          onClick={create}
          className="w-full py-2.5 rounded-xl bg-[#fe0000] hover:bg-[#cc0000] text-white font-bold text-sm disabled:opacity-50"
        >
          {busy ? 'Creating…' : 'Create Product'}
        </button>
      </div>
    </div>
  );
}

type SectionFilter = 'all' | 'special' | string;

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [section, setSection] = useState<SectionFilter>('all');
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [creating, setCreating] = useState(false);
  const [creatingFestivalProduct, setCreatingFestivalProduct] = useState(false);

  const load = async () => {
    try {
      setError(null);
      setProducts(await listAdminProducts());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load products.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const del = useConfirmDelete<AdminProduct>(async (product) => {
    await deleteAdminProduct(product.productId);
    setProducts((prev) => prev.filter((p) => p.productId !== product.productId));
  });

  // Normal (non-festival) categories, in the order they first appear.
  const normalCategories = useMemo(() => {
    const seen = new Map<string, string>();
    for (const p of products) {
      if (p.categorySlug === SPECIAL_FESTIVAL_SLUG) continue;
      if (!seen.has(p.categorySlug)) seen.set(p.categorySlug, p.categoryName ?? p.categorySlug);
    }
    return Array.from(seen, ([slug, name]) => ({ slug, name }));
  }, [products]);

  const festivalCount = useMemo(
    () => products.filter((p) => p.categorySlug === SPECIAL_FESTIVAL_SLUG).length,
    [products],
  );

  const bySection = useMemo(() => {
    if (section === 'all') return products;
    if (section === 'special') return products.filter((p) => p.categorySlug === SPECIAL_FESTIVAL_SLUG);
    return products.filter((p) => p.categorySlug === section);
  }, [products, section]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return bySection;
    return bySection.filter(
      (p) => p.name.toLowerCase().includes(q) || p.productId.toLowerCase().includes(q) || p.categorySlug.toLowerCase().includes(q),
    );
  }, [bySection, query]);

  const replaceProduct = (updated: AdminProduct) =>
    setProducts((prev) => {
      const exists = prev.some((p) => p.productId === updated.productId);
      return exists ? prev.map((p) => (p.productId === updated.productId ? updated : p)) : [updated, ...prev];
    });

  const sectionButtonClass = (active: boolean) =>
    `flex items-center justify-between gap-2 w-full px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
      active ? 'bg-[#fe0000] text-white' : 'text-gray-600 hover:bg-gray-100'
    }`;

  return (
    <div className="max-w-6xl mx-auto">
      {editing && (
        <EditProductModal product={editing} onClose={() => setEditing(null)} onSaved={replaceProduct} />
      )}
      {creating && <CreateProductModal onClose={() => setCreating(false)} onCreated={replaceProduct} />}
      {creatingFestivalProduct && (
        <CreateProductModal
          specialFestival
          onClose={() => setCreatingFestivalProduct(false)}
          onCreated={replaceProduct}
        />
      )}
      {del.target && (
        <ConfirmDeleteModal
          title="Delete this product?"
          description={`"${del.target.name}" will be permanently removed from the menu. This cannot be undone — customers will no longer be able to find or order it.`}
          busy={del.busy}
          error={del.error}
          onCancel={del.cancel}
          onConfirm={del.confirm}
        />
      )}

      <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
        <h1 className="text-xl font-extrabold text-gray-900">Products &amp; Stock</h1>
        <div className="flex items-center gap-2">
          <button onClick={load} className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-800 px-3 py-1.5 rounded-full border border-gray-200 hover:bg-gray-50">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          <button onClick={() => setCreatingFestivalProduct(true)} className="flex items-center gap-1.5 text-xs font-bold text-[#fe0000] border border-[#fe0000] hover:bg-red-50 px-3 py-1.5 rounded-full">
            <Plus className="w-3.5 h-3.5" /> Add Special Festival Product
          </button>
          <button onClick={() => setCreating(true)} className="flex items-center gap-1.5 text-xs font-bold text-white bg-[#fe0000] hover:bg-[#cc0000] px-3 py-1.5 rounded-full">
            <Plus className="w-3.5 h-3.5" /> Add Product
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-5 items-start">
        {/* Sidebar — desktop */}
        <aside className="hidden md:flex w-52 shrink-0 flex-col gap-1 bg-white border border-gray-200 rounded-2xl p-2 sticky top-4">
          <button onClick={() => setSection('all')} className={sectionButtonClass(section === 'all')}>
            <span>All Products</span>
            <span className="opacity-70">{products.length}</span>
          </button>
          <button onClick={() => setSection('special')} className={sectionButtonClass(section === 'special')}>
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Special Festival
            </span>
            <span className="opacity-70">{festivalCount}</span>
          </button>
          {normalCategories.length > 0 && (
            <div className="pt-2 mt-1 border-t border-gray-100">
              <p className="px-3 pb-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wide">Categories</p>
              {normalCategories.map((c) => (
                <button key={c.slug} onClick={() => setSection(c.slug)} className={sectionButtonClass(section === c.slug)}>
                  <span className="truncate">{c.name}</span>
                  <span className="opacity-70 shrink-0">
                    {products.filter((p) => p.categorySlug === c.slug).length}
                  </span>
                </button>
              ))}
            </div>
          )}
        </aside>

        <div className="flex-1 min-w-0 space-y-4">
          {/* Sidebar — mobile (horizontal pills) */}
          <div className="md:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            <button onClick={() => setSection('all')} className={`shrink-0 ${sectionButtonClass(section === 'all')}`}>
              All ({products.length})
            </button>
            <button onClick={() => setSection('special')} className={`shrink-0 ${sectionButtonClass(section === 'special')}`}>
              <Sparkles className="w-3.5 h-3.5" /> Festival ({festivalCount})
            </button>
            {normalCategories.map((c) => (
              <button key={c.slug} onClick={() => setSection(c.slug)} className={`shrink-0 ${sectionButtonClass(section === c.slug)}`}>
                {c.name}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, slug, or category…"
              className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#fe0000]"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {isLoading ? (
            <div className="py-20 text-center text-sm text-gray-400">Loading products…</div>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((product) => (
                <div key={product.productId} className="bg-white rounded-2xl border border-gray-200 p-4">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-bold text-sm text-gray-900">{product.name}</p>
                        <StockBadge state={product.stockState} />
                        {product.categorySlug === SPECIAL_FESTIVAL_SLUG && section !== 'special' && (
                          <span className="flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                            <Sparkles className="w-3 h-3" /> Festival
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {product.categoryName ?? product.categorySlug} · <span className="font-mono">{product.productId}</span>
                      </p>
                      {product.customMessage && (
                        <p className="text-xs text-gray-500 mt-1 italic">"{product.customMessage}"</p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-gray-900">
                        ₹{product.price}
                        {product.originalPrice != null && product.originalPrice > product.price && (
                          <span className="ml-1 text-gray-400 line-through">₹{product.originalPrice}</span>
                        )}
                      </p>
                      {product.quantity != null && product.unitType && (
                        <p className="text-xs text-gray-400">{product.quantity} {product.unitType} per item</p>
                      )}
                      <p className="text-xs text-gray-400">{product.stock ?? '—'} in stock</p>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center gap-4">
                    <button onClick={() => setEditing(product)} className="flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-gray-800">
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <StockActions product={product} onChanged={replaceProduct} />
                    <button
                      onClick={() => del.request(product)}
                      className="flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700 ml-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <div className="py-20 text-center text-sm text-gray-400">
                  {query ? `No products match "${query}".` : 'Nothing in this section yet.'}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
