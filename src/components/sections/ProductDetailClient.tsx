'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Box, Check, ChevronRight, DoorOpen, Image as ImageIcon, Layers, Minus, Moon, Plus, RotateCw, Star } from 'lucide-react';
import { formatKZT, Product, PRODUCTS } from '@/data/products';
import { useStore } from '@/store/useStore';

const Product3DViewer = dynamic(
  () => import('@/components/three/Product3DViewer').then((m) => m.Product3DViewer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <div className="h-32 w-32 animate-pulse rounded-full bg-white/70" />
      </div>
    ),
  }
);

const EASE = [0.22, 1, 0.36, 1] as const;

type InfoTab = 'details' | 'dimensions' | 'care';

export function ProductDetailClient({ product }: { product: Product }) {
  const [selectedSwatch, setSelectedSwatch] = useState(product.swatches[0]);
  const [quantity, setQuantity] = useState(1);
  const [viewMode, setViewMode] = useState<'3d' | 'photo'>('3d');
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [nightMode, setNightMode] = useState(false);
  const [addedState, setAddedState] = useState(false);
  const [activeTab, setActiveTab] = useState<InfoTab>('details');

  const addToCart = useStore((s) => s.addToCart);

  const related = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);

  const handleAdd = () => {
    addToCart(product, selectedSwatch, quantity);
    setAddedState(true);
    setTimeout(() => setAddedState(false), 1600);
  };

  return (
    <div className="bg-alabaster pb-24 pt-8 md:pt-12">
      <div className="mx-auto max-w-[1380px] px-5 md:px-10">
        {/* Breadcrumbs */}
        <nav aria-label="Хлебные крошки" className="mb-8 flex flex-wrap items-center gap-2 text-[13px] text-muted">
          <Link href="/" className="transition-colors hover:text-ink">
            Главная
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/#catalog" className="transition-colors hover:text-ink">
            {product.category}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-medium text-ink">{product.name}</span>
        </nav>

        {/* 2-Column Editorial Split */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* LEFT: Large Interactive 3D Studio Stage */}
          <div className="lg:col-span-7">
            <div
              className="relative overflow-hidden rounded-bento border border-hairline transition-colors duration-500"
              style={{ backgroundColor: viewMode === '3d' && nightMode ? '#181816' : product.backdrop }}
            >
              {/* Top Controls inside Stage */}
              <div className="relative z-10 flex items-center justify-between gap-3 p-5">
                <div className="inline-flex rounded-full border border-ink/10 bg-white/90 p-1 backdrop-blur-sm">
                  <button
                    type="button"
                    onClick={() => setViewMode('3d')}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[12px] font-semibold transition-colors ${
                      viewMode === '3d' ? 'bg-ink text-alabaster' : 'text-muted hover:text-ink'
                    }`}
                  >
                    <Box className="h-3.5 w-3.5" />
                    <span>3D Студия</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('photo')}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[12px] font-semibold transition-colors ${
                      viewMode === 'photo' ? 'bg-ink text-alabaster' : 'text-muted hover:text-ink'
                    }`}
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>Фото</span>
                  </button>
                </div>

                <span className="hidden items-center gap-1.5 rounded-full border border-ink/10 bg-white/85 px-3.5 py-1.5 text-[11px] font-medium text-ink sm:inline-flex">
                  <RotateCw className="h-3 w-3 text-accent" />
                  <span>{viewMode === '3d' ? 'Вращайте 360° мышкой' : product.leadTime}</span>
                </span>
              </div>

              {/* 3D / Photo Viewport */}
              <div className="relative h-[380px] sm:h-[460px] lg:h-[520px]">
                {viewMode === '3d' ? (
                  <Product3DViewer
                    variant={product.modelVariant}
                    swatch={selectedSwatch}
                    doorsOpen={doorsOpen}
                    exploded={exploded}
                    nightMode={nightMode}
                  />
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="h-full w-full px-5 pb-5"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full rounded-[18px] object-cover"
                    />
                  </motion.div>
                )}
              </div>

              {/* Interactive 3D Animation Controls Bar */}
              {viewMode === '3d' && (
                <div className="flex flex-wrap items-center gap-2 border-t border-ink/10 bg-white/80 px-5 py-3 backdrop-blur-sm">
                  <button
                    type="button"
                    onClick={() => setDoorsOpen((v) => !v)}
                    aria-pressed={doorsOpen}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-[12px] font-semibold transition-colors ${
                      doorsOpen
                        ? 'border-accent bg-accent text-white'
                        : 'border-hairline bg-white text-ink hover:border-ink'
                    }`}
                  >
                    <DoorOpen className="h-3.5 w-3.5" />
                    <span>{doorsOpen ? 'Закрыть механизм' : 'Открыть фасады / механизм'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setExploded((v) => !v)}
                    aria-pressed={exploded}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-[12px] font-semibold transition-colors ${
                      exploded
                        ? 'border-accent bg-accent text-white'
                        : 'border-hairline bg-white text-ink hover:border-ink'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>3D Присадка ЧПУ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNightMode((v) => !v)}
                    aria-pressed={nightMode}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-[12px] font-semibold transition-colors ${
                      nightMode
                        ? 'border-accent bg-accent text-white'
                        : 'border-hairline bg-white text-ink hover:border-ink'
                    }`}
                  >
                    <Moon className="h-3.5 w-3.5" />
                    <span>Вечер LED</span>
                  </button>
                </div>
              )}

              {/* Active Finish Readout Bar */}
              <div className="flex items-center justify-between border-t border-ink/10 bg-white/60 px-6 py-3.5 backdrop-blur-sm">
                <div className="flex items-center gap-2.5 text-[13px]">
                  <span
                    className="h-4 w-4 rounded-full border border-ink/20"
                    style={{ backgroundColor: selectedSwatch.hex }}
                  />
                  <span className="text-muted">Отделка:</span>
                  <strong className="font-semibold text-ink">{selectedSwatch.name}</strong>
                </div>
                <span className="micro-label text-ink/70">CNC ±0.1 MM</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Specifications, Swatches, Quantity & Morphing Add to Bag */}
          <div className="flex flex-col lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="micro-label">{product.category} · {product.leadTime}</span>
              <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink tabular-nums">
                <Star className="h-3.5 w-3.5 fill-ink text-ink" />
                {product.rating.toFixed(1)}
                <span className="font-normal text-muted">({product.reviewsCount})</span>
              </span>
            </div>

            <h1 className="editorial-heading mt-3 font-display text-3xl font-bold text-ink md:text-5xl">
              {product.name}
            </h1>

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="font-display text-3xl font-bold text-ink tabular-nums">
                {formatKZT(product.price * quantity)}
              </span>
              <span className="rounded-full bg-white px-3 py-1 text-[12px] font-medium text-muted border border-hairline tabular-nums">
                Kaspi / Jusan 0-0-24: от {formatKZT(Math.round((product.price * quantity) / 24))}/мес
              </span>
            </div>

            <p className="mt-5 text-[15px] leading-relaxed text-muted">{product.description}</p>

            {/* Circular Finish Swatches -> Instant 3D Material Swap */}
            <div className="mt-7 border-t border-hairline pt-6">
              <div className="flex items-center justify-between">
                <span className="micro-label">Отделка и материал</span>
                <span className="text-[13px] font-semibold text-ink">{selectedSwatch.name}</span>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-3">
                {product.swatches.map((swatch) => {
                  const isActive = selectedSwatch.id === swatch.id;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => setSelectedSwatch(swatch)}
                      aria-label={`Выбрать отделку ${swatch.name}`}
                      aria-pressed={isActive}
                      title={swatch.name}
                      className={`relative h-10 w-10 rounded-full border border-ink/15 transition-transform duration-200 hover:scale-105 ${
                        isActive
                          ? 'ring-2 ring-ink ring-offset-2 ring-offset-alabaster'
                          : ''
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    >
                      {isActive && (
                        <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-alabaster bg-accent" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper + Morphing Add to Bag CTA */}
            <div className="mt-7 flex items-center gap-3">
              <div className="inline-flex h-12 items-center rounded-full border border-hairline bg-white px-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Уменьшить количество"
                  className="grid h-9 w-9 place-items-center rounded-full text-ink transition-colors hover:bg-alabaster"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-9 text-center text-[15px] font-semibold text-ink tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Увеличить количество"
                  className="grid h-9 w-9 place-items-center rounded-full text-ink transition-colors hover:bg-alabaster"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <motion.button
                type="button"
                onClick={handleAdd}
                whileTap={{ scale: 0.98 }}
                className={`relative flex h-12 flex-1 items-center justify-center gap-2 overflow-hidden rounded-full px-6 text-[14px] font-semibold transition-colors duration-300 ${
                  addedState
                    ? 'bg-[#1D7A46] text-white'
                    : 'bg-ink text-alabaster hover:bg-accent'
                }`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {addedState ? (
                    <motion.span
                      key="added"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25, ease: EASE }}
                      className="inline-flex items-center gap-2"
                    >
                      <Check className="h-4 w-4" strokeWidth={2.5} />
                      <span>Added · В корзине</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="add"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25, ease: EASE }}
                    >
                      Add to bag · {formatKZT(product.price * quantity)}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>

            {/* Details / Dimensions / Care Tabs */}
            <div className="mt-9 border-t border-hairline pt-6">
              <div className="flex gap-6 border-b border-hairline" role="tablist">
                {(
                  [
                    ['details', 'Details'],
                    ['dimensions', 'Dimensions'],
                    ['care', 'Care'],
                  ] as const
                ).map(([id, label]) => {
                  const isActive = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(id)}
                      className={`relative pb-3 text-[13px] font-semibold transition-colors ${
                        isActive ? 'text-ink' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {label}
                      {isActive && (
                        <motion.span
                          layoutId="pdpTabUnderline"
                          transition={{ duration: 0.35, ease: EASE }}
                          className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-accent"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pt-5">
                <AnimatePresence mode="wait">
                  {activeTab === 'details' && (
                    <motion.ul
                      key="details"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.3, ease: EASE }}
                      className="space-y-2.5 text-[14px] text-muted"
                    >
                      {product.details.map((line) => (
                        <li key={line} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </motion.ul>
                  )}

                  {activeTab === 'dimensions' && (
                    <motion.dl
                      key="dimensions"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.3, ease: EASE }}
                      className="divide-y divide-hairline text-[14px]"
                    >
                      {product.dimensions.map((d) => (
                        <div key={d.label} className="flex justify-between py-2.5">
                          <dt className="text-muted">{d.label}</dt>
                          <dd className="font-semibold text-ink tabular-nums">{d.value}</dd>
                        </div>
                      ))}
                    </motion.dl>
                  )}

                  {activeTab === 'care' && (
                    <motion.ul
                      key="care"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.3, ease: EASE }}
                      className="space-y-2.5 text-[14px] text-muted"
                    >
                      {product.care.map((line) => (
                        <li key={line} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink/40" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Related Objects */}
        <section className="mt-20 border-t border-hairline pt-14">
          <span className="micro-label">Смотрите также</span>
          <h2 className="editorial-heading mt-2 font-display text-2xl font-bold text-ink md:text-3xl">
            Дополните пространство
          </h2>
          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/product/${item.slug}`}
                className="group overflow-hidden rounded-bento border border-hairline bg-white"
              >
                <div className="p-4" style={{ backgroundColor: item.backdrop }}>
                  <div className="overflow-hidden rounded-[16px]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                </div>
                <div className="p-4">
                  <div className="font-display text-[15px] font-bold text-ink">{item.name}</div>
                  <div className="mt-1 text-[13px] font-semibold text-muted tabular-nums">
                    {formatKZT(item.price)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
