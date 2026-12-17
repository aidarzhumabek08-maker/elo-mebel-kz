'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion, useScroll } from 'framer-motion';
import { ArrowDownRight, ArrowRight, DoorOpen, Layers, Moon } from 'lucide-react';
import { formatKZT, ModelVariant } from '@/data/products';

const HeroScrollCanvas = dynamic(
  () => import('@/components/three/HeroScrollCanvas').then((m) => m.HeroScrollCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <div className="h-44 w-44 rounded-full bg-hairline/60 blur-2xl" />
      </div>
    ),
  }
);

const EASE = [0.22, 1, 0.36, 1] as const;

const TRUST_PARTNERS = [
  'EGGER AUSTRIA',
  'BLUM HARDWARE',
  'HETTICH GERMANY',
  'KASPI 0-0-24',
  'JUSAN BANK',
  'ЧПУ ±0.1 ММ',
];

const HERO_MODELS: { id: ModelVariant; label: string; slug: string }[] = [
  { id: 'kitchen-island', label: 'Кухня', slug: 'gola-quartz-kitchen' },
  { id: 'wardrobe-glass', label: 'Шкаф-купе', slug: 'bronze-vitrine-wardrobe' },
  { id: 'lounge-chair', label: 'Кресло', slug: 'monolith-lounge' },
  { id: 'modular-sofa', label: 'Диван', slug: 'cloud-boucle-sofa' },
  { id: 'platform-bed', label: 'Кровать', slug: 'atelier-panel-bed' },
];

export function HeroAndSpecsSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);

  const [heroVariant, setHeroVariant] = useState<ModelVariant>('kitchen-island');
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [nightMode, setNightMode] = useState(false);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  useEffect(() => {
    return scrollYProgress.on('change', (latest) => {
      scrollProgressRef.current = latest;
    });
  }, [scrollYProgress]);

  const activeModel = HERO_MODELS.find((m) => m.id === heroVariant) || HERO_MODELS[0];

  return (
    <div
      ref={trackRef}
      className={`relative transition-colors duration-500 ${
        nightMode ? 'bg-[#171715]' : 'bg-alabaster'
      }`}
    >
      {/* Sticky Full-Viewport WebGL 3D Canvas spanning Hero + Specs Split */}
      <div className="pointer-events-none sticky top-[72px] z-20 h-[calc(100svh-72px)] w-full overflow-hidden">
        <HeroScrollCanvas
          scrollProgressRef={scrollProgressRef}
          variant={heroVariant}
          doorsOpen={doorsOpen}
          exploded={exploded}
          nightMode={nightMode}
        />
      </div>

      {/* Negative pull-up so Section 1 & Section 2 flow seamlessly around the sticky 3D Canvas */}
      <div className="relative -mt-[calc(100svh-72px)]">
        {/* =============================================================== */}
        {/* SCREEN 1: 3D SCROLL HERO + INTERACTIVE 3D DOCK + TRUST BAR      */}
        {/* =============================================================== */}
        <section className="relative flex min-h-[calc(100svh-72px)] flex-col justify-between">
          <div className="mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-between px-5 pb-6 pt-6 md:px-10 md:pt-8">
            {/* Top Editorial Header */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE }}
              className="relative z-30 mx-auto max-w-4xl text-center"
            >
              <div
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 backdrop-blur-sm ${
                  nightMode
                    ? 'border-white/15 bg-white/10 text-alabaster'
                    : 'border-hairline bg-white/95 text-ink'
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-accent" />
                <span className={`micro-label ${nightMode ? 'text-alabaster/90' : 'text-ink'}`}>
                  Алматы · @elo_mebel.kz · 15–18 дней
                </span>
              </div>

              <h1
                className={`editorial-heading mt-4 font-display text-[clamp(2.1rem,5vw,4.5rem)] font-bold transition-colors duration-500 ${
                  nightMode ? 'text-alabaster' : 'text-ink'
                }`}
              >
                Мебель архитектурной точности
              </h1>
            </motion.div>

            {/* Sculptural Open Air Zone for Centered 3D Model */}
            <div className="h-[240px] sm:h-[280px] md:h-[310px]" aria-hidden="true" />

            {/* Interactive 3D Animation Control Bar + Hero CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE }}
              className="relative z-30 space-y-4"
            >
              {/* Crisp Interactive 3D Switcher & Animation Controls */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-hairline bg-white/95 p-1 backdrop-blur-md">
                  {HERO_MODELS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setHeroVariant(m.id)}
                      className={`h-9 rounded-full px-3.5 text-[12px] font-semibold transition-colors ${
                        heroVariant === m.id
                          ? 'bg-ink text-alabaster'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="inline-flex flex-wrap items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDoorsOpen((v) => !v)}
                    aria-pressed={doorsOpen}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-[12px] font-semibold transition-colors ${
                      doorsOpen
                        ? 'border-accent bg-accent text-white'
                        : 'border-hairline bg-white/95 text-ink hover:border-ink'
                    }`}
                  >
                    <DoorOpen className="h-3.5 w-3.5" />
                    <span>{doorsOpen ? 'Закрыть фасады' : 'Открыть фасады'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setExploded((v) => !v)}
                    aria-pressed={exploded}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-[12px] font-semibold transition-colors ${
                      exploded
                        ? 'border-accent bg-accent text-white'
                        : 'border-hairline bg-white/95 text-ink hover:border-ink'
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>3D Присадка ЧПУ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNightMode((v) => !v)}
                    aria-pressed={nightMode}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-[12px] font-semibold transition-colors ${
                      nightMode
                        ? 'border-accent bg-accent text-white'
                        : 'border-hairline bg-white/95 text-ink hover:border-ink'
                    }`}
                  >
                    <Moon className="h-3.5 w-3.5" />
                    <span>Вечер LED</span>
                  </button>
                </div>
              </div>

              {/* Bottom Editorial Copy + Primary Actions */}
              <div
                className={`flex flex-col items-start justify-between gap-4 rounded-bento p-3 backdrop-blur-sm md:flex-row md:items-end md:bg-transparent md:p-0 md:backdrop-blur-none ${
                  nightMode ? 'bg-graphite/70' : 'bg-alabaster/80'
                }`}
              >
                <p
                  className={`max-w-md text-[14px] leading-relaxed md:text-[15px] ${
                    nightMode ? 'text-alabaster/75' : 'text-muted'
                  }`}
                >
                  Спокойная скандинавская архитектура, европейские плиты Egger, фурнитура Blum
                  и станочная присадка ЧПУ{' '}
                  <strong className={nightMode ? 'text-white' : 'text-ink'}>±0.1 мм</strong>.
                  Рассрочка Kaspi и Jusan без переплат.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={`/product/${activeModel.slug}`}
                    className="inline-flex h-12 items-center gap-2.5 rounded-full bg-ink px-7 text-[14px] font-semibold text-alabaster transition-colors duration-300 hover:bg-accent"
                  >
                    <span>Настроить в 3D</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href="#catalog"
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-hairline bg-white px-6 text-[14px] font-semibold text-ink transition-colors duration-300 hover:border-ink"
                  >
                    <span>Смотреть каталог</span>
                    <ArrowDownRight className="h-4 w-4 text-muted" />
                  </a>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Partner / Trust Bar */}
          <div className="relative z-30 border-y border-hairline bg-white/85 backdrop-blur-sm">
            <div className="mx-auto grid max-w-[1380px] grid-cols-2 divide-x divide-y divide-hairline px-5 sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0 md:px-10">
              {TRUST_PARTNERS.map((partner) => (
                <div
                  key={partner}
                  className="flex items-center justify-center py-4 text-center"
                >
                  <span className="micro-label text-ink/75">{partner}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =============================================================== */}
        {/* SCREEN 2: SCROLL-LINKED SPLIT SPECS SECTION                     */}
        {/* =============================================================== */}
        <section
          id="specs"
          className="relative z-30 flex min-h-[100svh] items-center py-24 md:py-32"
        >
          <div className="mx-auto grid w-full max-w-[1380px] grid-cols-1 items-center gap-10 px-5 lg:grid-cols-12 md:px-10">
            {/* Left Block: Collection Title & Teaser */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.55, ease: EASE }}
              className="rounded-bento border border-hairline bg-white/92 p-7 backdrop-blur-md lg:col-span-4 lg:p-8"
            >
              <span className="micro-label text-accent">Series 01 · Interactive Mechanics</span>
              <h2 className="editorial-heading mt-3 font-display text-3xl font-bold text-ink md:text-4xl">
                Живые фасады и ЧПУ-узлы
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted">
                Откройте ящики, раздвиньте стеклянные двери шкафа-купе или активируйте
                взрыв-схему 3D-присадки — каждая деталь подогнана с точностью ±0.1 мм.
              </p>

              <div className="mt-7 grid grid-cols-2 gap-4 border-t border-hairline pt-6">
                <div>
                  <span className="micro-label block">Точность ЧПУ</span>
                  <span className="mt-1 block font-display text-xl font-bold text-ink tabular-nums">
                    ±0.1 мм
                  </span>
                </div>
                <div>
                  <span className="micro-label block">Проекты от</span>
                  <span className="mt-1 block font-display text-xl font-bold text-ink tabular-nums">
                    {formatKZT(235000)}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Center Architectural Window for the Rotated 180° 3D Model */}
            <div
              className="hidden h-[380px] lg:col-span-4 lg:flex lg:flex-col lg:items-center lg:justify-end"
              aria-hidden="true"
            >
              <div className="rounded-full border border-hairline bg-white/90 px-4 py-1.5 backdrop-blur-sm">
                <span className="micro-label text-ink">180° Scroll Orbit · Studio PBR</span>
              </div>
            </div>

            {/* Right Block: Technical Details & Accent CTA */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.55, delay: 0.08, ease: EASE }}
              className="rounded-bento border border-hairline bg-white/92 p-7 backdrop-blur-md lg:col-span-4 lg:p-8"
            >
              <span className="micro-label">Инженерные характеристики</span>
              <dl className="mt-5 divide-y divide-hairline text-[14px]">
                <div className="flex items-center justify-between py-3">
                  <dt className="text-muted">Плиты</dt>
                  <dd className="font-semibold text-ink">Egger E0.5 / МДФ Эмаль</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-muted">Фурнитура</dt>
                  <dd className="font-semibold text-ink">Blum · Hettich 200K</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-muted">Свет</dt>
                  <dd className="font-semibold text-ink">Врезной LED 3000K</dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-muted">Изготовление</dt>
                  <dd className="font-semibold text-ink tabular-nums">15–18 дней</dd>
                </div>
              </dl>

              <Link
                href={`/product/${activeModel.slug}`}
                className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 text-[14px] font-semibold text-white transition-opacity duration-300 hover:opacity-90"
              >
                <span>Открыть в 3D-студии</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Smooth Transition Runway */}
        <div className="h-[20vh] md:h-[26vh]" aria-hidden="true" />
      </div>
    </div>
  );
}
