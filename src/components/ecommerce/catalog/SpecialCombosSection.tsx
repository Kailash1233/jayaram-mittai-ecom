'use client';

// =============================================================================
// JAYARAM MITTAI ECOMMERCE PLATFORM — SPECIAL COMBOS FEATURED SECTION
// Backend-driven: shows whatever products the admin has added under the
// `special-combos` category (via the existing Admin → Products screen —
// no separate combos feature needed, that category slug just gets a
// featured strip here instead of a tab in the main grid). Renders nothing
// if the admin hasn't added any yet, instead of showing fake placeholders.
// =============================================================================

import React from 'react';
import { Sparkles } from 'lucide-react';
import { ProductCard } from './ProductCard';
import { JayaramMittaiProduct } from '@/lib/ecommerce/types';

export const SPECIAL_COMBOS_CATEGORY_SLUG = 'special-combos';

interface SpecialCombosSectionProps {
  products: JayaramMittaiProduct[];
  onAdd?: (productName: string, event: React.MouseEvent) => void;
}

export function SpecialCombosSection({ products, onAdd }: SpecialCombosSectionProps) {
  if (products.length === 0) return null;

  return (
    <section id="special-combos" className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5 border-b border-[#e8e4da] dark:border-[#2e2e38] pb-4">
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

      <div className="flex gap-4 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory">
        {products.map((product) => (
          <div key={product.id} className="w-[46%] sm:w-[30%] lg:w-[23%] shrink-0 snap-start">
            <ProductCard product={product} onAdd={onAdd} />
          </div>
        ))}
      </div>
    </section>
  );
}
