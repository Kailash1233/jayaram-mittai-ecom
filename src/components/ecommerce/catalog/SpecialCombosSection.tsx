'use client';

// =============================================================================
// JAYARAM MITTAI ECOMMERCE PLATFORM — SPECIAL COMBOS FEATURED SECTION
// Backend-driven: shows whatever products the admin has added under the
// `special-combos` category (via Admin → Products → Add Special Festival
// Product — no separate combos feature needed, that category slug just
// gets this rich featured treatment instead of a tab in the main grid).
// Renders nothing if the admin hasn't added any yet, instead of fake
// placeholders. Each card shows full product detail (not the compact grid
// card) since festival items are meant to be the site's showcase pieces.
// =============================================================================

import React, { useState } from 'react';
import Image from 'next/image';
import { Sparkles, Plus, Minus, ShieldCheck, AlertCircle } from 'lucide-react';
import { evaluateProductAvailability } from '@/lib/ecommerce/calculations';
import { useCart } from '@/context/CartContext';
import { JayaramMittaiProduct } from '@/lib/ecommerce/types';

export const SPECIAL_COMBOS_CATEGORY_SLUG = 'special-combos';

const FALLBACK_IMAGE = '/images/food/Rasamalai_plated_on_white_dish_202608251905.jpeg';

interface FestivalCardProps {
  product: JayaramMittaiProduct;
  onAdd?: (productName: string, event: React.MouseEvent) => void;
}

function FestivalCard({ product, onAdd }: FestivalCardProps) {
  const { items, addItem, updateQuantity } = useCart();
  const [imgSrc, setImgSrc] = useState(product.image_url || FALLBACK_IMAGE);

  const cartItem = items.find((i) => i.product.id === product.id);
  const quantity = cartItem ? cartItem.quantity : 0;
  const availability = evaluateProductAvailability(product);

  const hasDiscount = product.original_price != null && product.original_price > product.price;
  const discountPercent = hasDiscount
    ? Math.round((1 - product.price / (product.original_price as number)) * 100)
    : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-6 bg-[#fffdfa] dark:bg-[#1e1e24] rounded-3xl border border-[#e8e4da] dark:border-[#2e2e38] p-5 sm:p-6 shadow-sm">
      {/* Image */}
      <div className="sm:col-span-5 relative">
        <div className="relative w-full h-56 sm:h-64 rounded-2xl overflow-hidden bg-[#f9f4ec] dark:bg-[#25252d] shadow-md">
          <Image
            src={imgSrc}
            alt={product.name}
            fill
            className={`object-cover transition-transform duration-700 hover:scale-105 ${
              !availability.isAvailable ? 'grayscale opacity-70' : ''
            }`}
            sizes="(max-width: 640px) 100vw, 40vw"
            onError={() => setImgSrc(FALLBACK_IMAGE)}
          />
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1 bg-[#fe0000] text-white text-[10px] font-extrabold h-6 px-3 rounded-full uppercase tracking-wider shadow-md leading-none">
              <Sparkles className="w-3 h-3 shrink-0" /> Festival Special
            </span>
            {hasDiscount && (
              <span className="flex items-center bg-emerald-600 text-white text-[10px] font-extrabold h-6 px-3 rounded-full shadow-md leading-none shrink-0">
                {discountPercent}% OFF
              </span>
            )}
          </div>
          {!availability.isAvailable && (
            <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-3 text-center">
              <div className="bg-white/95 dark:bg-gray-900/95 px-3 py-1.5 rounded-xl shadow-lg border border-red-200 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-[#fe0000] shrink-0" />
                <span className="text-[11px] font-bold text-[#fe0000]">
                  {availability.customMessage || 'Unavailable'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="sm:col-span-7 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-xl sm:text-2xl text-gray-900 dark:text-white">
            {product.name}
          </h3>
          {product.unit && (
            <p className="text-xs text-gray-400 mt-0.5">{product.unit}</p>
          )}
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-2.5 leading-relaxed">
            {product.description || 'A handcrafted festival special, prepared fresh for the occasion.'}
          </p>
        </div>

        <div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-800 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="font-extrabold text-2xl sm:text-3xl text-[#fe0000]">
                ₹{product.price}
              </span>
              {hasDiscount && (
                <span className="text-sm text-gray-400 line-through">₹{product.original_price}</span>
              )}
            </div>

            {!availability.isAvailable ? (
              <span className="text-xs font-bold text-gray-400 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-full">
                Sold Out
              </span>
            ) : quantity === 0 ? (
              <button
                onClick={(e) => {
                  addItem(product, 1);
                  onAdd?.(product.name, e);
                }}
                className="px-6 py-2.5 rounded-full bg-[#fe0000] hover:bg-[#cc0000] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all hover:scale-105 active:scale-95 flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            ) : (
              <div className="flex items-center gap-3 bg-[#fff0f0] dark:bg-red-950/40 border border-[#fcd4d4] dark:border-red-900/50 px-3 py-2 rounded-full text-[#fe0000] font-bold">
                <button
                  onClick={() => updateQuantity(product.id, quantity - 1)}
                  className="p-1 hover:bg-[#ffe6e6] dark:hover:bg-red-900/60 rounded-full transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-sm font-extrabold w-5 text-center">{quantity}</span>
                <button
                  onClick={() => updateQuantity(product.id, quantity + 1)}
                  className="p-1 hover:bg-[#ffe6e6] dark:hover:bg-red-900/60 rounded-full transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0f7a42] shrink-0" />
            <span>100% Pure Vegetarian · Freshly Prepared · Secure Payment</span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SpecialCombosSectionProps {
  products: JayaramMittaiProduct[];
  onAdd?: (productName: string, event: React.MouseEvent) => void;
}

export function SpecialCombosSection({ products, onAdd }: SpecialCombosSectionProps) {
  if (products.length === 0) return null;

  return (
    <section id="special-combos" className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 border-b border-[#e8e4da] dark:border-[#2e2e38] pb-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#fe0000] uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Featured Assortment</span>
          </div>
          <h2 className="font-extrabold text-2xl sm:text-3xl text-gray-900 dark:text-white">
            Special Combos &amp; Gift Boxes
          </h2>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 max-w-md">
          Handpicked grand celebration assortments, perfect for family get-togethers, corporate orders, and gifting.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {products.map((product) => (
          <FestivalCard key={product.id} product={product} onAdd={onAdd} />
        ))}
      </div>
    </section>
  );
}
