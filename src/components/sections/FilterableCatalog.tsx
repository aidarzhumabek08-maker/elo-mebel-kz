'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Plus, Star } from 'lucide-react';
import { CATEGORIES, formatKZT, ProductCategory, PRODUCTS } from '@/data/products';
import { useStore } from '@/store/useStore';

const EASE = [0.22, 1, 0.36, 1] as const;

export function FilterableCatalog() {
  const [activeCategory, setActiveCategory] = useState<'Все' | ProductCategory>('Все');
  const addToCart = useStore((s) => s.addToCart);

  const filtered = useMemo(() => {
    if (activeCategory === 'Все') return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  return (
    <section id="catalog" className="border-t border-hairline bg-alabaster py-24 md:py-28">
      <div className="mx-auto max-w-[1380px] px-5 md:px-10">
        {/* Header + Animated Pill Tabs */}
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="micro-label">This week&apos;s favourites</span>
            <h2 className="editorial-heading mt-2 font-display text-3xl font-bold text-ink md:text-5xl">
              Избранное недели
            </h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Фильтр категорий мебели"
          >
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(cat)}
                  className={`relative h-11 rounded-full px-5 text-[13px] font-semibold transition-colors duration-300 ${
                    isActive
                      ? 'text-alabaster'
                      : 'border border-hairline bg-white text-muted hover:border-ink hover:text-ink'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="catalogActivePill"
                      transition={{ duration: 0.4, ease: EASE }}
                      className="absolute inset-0 rounded-full bg-ink"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((product) => (
            <motion.article
              key={product.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="group flex flex-col overflow-hidden rounded-bento border border-hairline bg-white"
            >
              {/* Soft Pastel Image Stage */}
              <Link
                href={`/product/${product.slug}`}
                className="relative block overflow-hidden p-4"
                style={{ backgroundColor: product.backdrop }}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="micro-label text-ink/70">{product.category}</span>
                  {product.badge ? (
                    <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-accent">
                      {product.badge}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-ink tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-ink text-ink" />
                      {product.rating.toFixed(1)}
                    </span>
                  )}
                </div>

                <div className="overflow-hidden rounded-[18px]">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="aspect-[4/3.1] w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />
                </div>
              </Link>

              {/* Card Body */}
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`/product/${product.slug}`}
                    className="font-display text-[17px] font-bold tracking-[-0.02em] text-ink transition-colors hover:text-accent"
                  >
                    {product.name}
                  </Link>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-muted tabular-nums">
                    <Star className="h-3 w-3 fill-ink text-ink" />
                    {product.rating.toFixed(1)}
                  </span>
                </div>

                <p className="mt-1 text-[13px] text-muted">{product.subtitle}</p>

                {/* Mini Swatch Preview */}
                <div className="mt-3.5 flex items-center gap-1.5">
                  {product.swatches.map((s) => (
                    <span
                      key={s.id}
                      title={s.name}
                      className="h-3.5 w-3.5 rounded-full border border-ink/15"
                      style={{ backgroundColor: s.hex }}
                    />
                  ))}
                  <span className="ml-1 text-[11px] text-muted">
                    {product.swatches.length} отт.
                  </span>
                </div>

                <div className="mt-auto flex items-center justify-between gap-3 border-t border-hairline pt-4">
                  <div>
                    <span className="block font-display text-[17px] font-bold text-ink tabular-nums">
                      {formatKZT(product.price)}
                    </span>
                    <span className="text-[11px] text-muted tabular-nums">
                      от {formatKZT(Math.round(product.price / 24))}/мес
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => addToCart(product, product.swatches[0], 1)}
                    aria-label={`Добавить ${product.name} в корзину`}
                    className="inline-flex h-11 items-center gap-1.5 rounded-full bg-ink px-4 text-[13px] font-semibold text-alabaster transition-colors duration-300 hover:bg-accent"
                  >
                    <Plus className="h-4 w-4" />
                    <span>В корзину</span>
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
