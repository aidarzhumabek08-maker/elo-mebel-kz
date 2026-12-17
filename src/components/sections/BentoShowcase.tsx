'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight, Layers, ShieldCheck } from 'lucide-react';
import { formatKZT, PRODUCTS } from '@/data/products';

const EASE = [0.22, 1, 0.36, 1] as const;

export function BentoShowcase() {
  const flagship = PRODUCTS[1]; // Gola Quartz Kitchen
  const wardrobe = PRODUCTS[2]; // Vitrine Bronze Wardrobe

  return (
    <section id="bento" className="bg-alabaster py-24 md:py-28">
      <div className="mx-auto max-w-[1380px] px-5 md:px-10">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="micro-label">Архитектурная коллекция</span>
            <h2 className="editorial-heading mt-2 font-display text-3xl font-bold text-ink md:text-5xl">
              Пространства под ключ
            </h2>
          </div>
          <p className="max-w-md text-[15px] text-muted">
            Единый дизайн-код для кухни, гостиной, гардеробной и спальни — проектируем всю
            квартиру с автоматической VIP-скидкой −5%.
          </p>
        </div>

        {/* Asymmetric Scandinavian Bento Grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* LEFT COLUMN (7 cols): Large Editorial Block + 2 Lower Cards */}
          <div className="grid grid-cols-1 gap-5 lg:col-span-7">
            {/* Top Editorial Feature Card */}
            <motion.article
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="group relative overflow-hidden rounded-bento border border-hairline bg-stone-sand p-6 md:p-8"
            >
              <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                <div className="md:col-span-6">
                  <span className="micro-label text-ink/70">Editorial · 01</span>
                  <h3 className="editorial-heading mt-3 font-display text-2xl font-bold text-ink md:text-3xl">
                    Гардеробные со стеклом Бронза и LED
                  </h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-muted">
                    Ультратонкий алюминиевый профиль, закалённое тонированное стекло 4 мм и
                    датчики мягкого света 3000K.
                  </p>
                  <Link
                    href={`/product/${wardrobe.slug}`}
                    className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[13px] font-semibold text-alabaster transition-colors hover:bg-accent"
                  >
                    <span>Открыть проект</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="overflow-hidden rounded-[18px] md:col-span-6">
                  <img
                    src={wardrobe.image}
                    alt={wardrobe.name}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />
                </div>
              </div>
            </motion.article>

            {/* Two Lower Bento Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <motion.article
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, delay: 0.06, ease: EASE }}
                className="flex flex-col justify-between rounded-bento border border-hairline bg-stone-sage p-6 md:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="micro-label text-ink/70">Категория · 02</span>
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink">
                    <Layers className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-8">
                  <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-ink">
                    Мягкая мебель в бельгийском букле
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted">
                    Модульные диваны и кровати с защитой Anti-Claw и наполнением Memory Foam.
                  </p>
                  <Link
                    href="/product/cloud-boucle-sofa"
                    className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink transition-colors hover:text-accent"
                  >
                    <span>Смотреть диван</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </motion.article>

              <motion.article
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, delay: 0.12, ease: EASE }}
                className="flex flex-col justify-between rounded-bento border border-hairline bg-white p-6 md:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="micro-label text-accent">Сервис · Алматы</span>
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-alabaster text-ink">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-8">
                  <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-ink">
                    15–18 дней и рассрочка 0-0-24
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted">
                    Бесплатный замер, ЧПУ-присадка ±0.1 мм, чистый монтаж и Kaspi / Jusan Bank без
                    переплат.
                  </p>
                  <a
                    href="#faq"
                    className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink transition-colors hover:text-accent"
                  >
                    <span>Условия заказа</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </motion.article>
            </div>
          </div>

          {/* RIGHT COLUMN (5 cols): Tall Flagship Card with Circular Stamp Badge */}
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, delay: 0.08, ease: EASE }}
            className="group relative flex flex-col justify-between overflow-hidden rounded-bento border border-hairline bg-stone-mist p-6 md:p-8 lg:col-span-5"
          >
            {/* Circular Stamp Badge */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="micro-label text-ink/70">Флагман недели</span>
                <h3 className="editorial-heading mt-2 font-display text-2xl font-bold text-ink md:text-3xl">
                  {flagship.name}
                </h3>
              </div>

              <div className="grid h-[74px] w-[74px] shrink-0 place-items-center rounded-full border border-ink/15 bg-white text-center">
                <div className="leading-tight">
                  <span className="block text-[9px] font-bold uppercase tracking-[0.12em] text-accent">
                    Almaty
                  </span>
                  <span className="block font-display text-[13px] font-bold text-ink tabular-nums">
                    15–18д
                  </span>
                  <span className="block text-[8px] uppercase tracking-[0.1em] text-muted">
                    CNC ±0.1
                  </span>
                </div>
              </div>
            </div>

            <div className="my-6 overflow-hidden rounded-[20px]">
              <img
                src={flagship.image}
                alt={flagship.name}
                className="aspect-[4/3.2] w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
              />
            </div>

            <div>
              <p className="text-[14px] leading-relaxed text-muted">{flagship.description}</p>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 pt-5">
                <div>
                  <span className="micro-label block">Базовый проект</span>
                  <span className="font-display text-2xl font-bold text-ink tabular-nums">
                    {formatKZT(flagship.price)}
                  </span>
                </div>
                <Link
                  href={`/product/${flagship.slug}`}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[14px] font-semibold text-alabaster transition-colors hover:bg-accent"
                >
                  <span>Настроить в 3D</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
