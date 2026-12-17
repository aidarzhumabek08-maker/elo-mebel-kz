'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';

export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith('/dashboard')) {
    return null;
  }

  return (
    <footer className="border-t border-hairline bg-alabaster pt-20 text-ink">
      <div className="mx-auto max-w-[1380px] px-5 md:px-10">
        <div className="grid grid-cols-1 gap-10 pb-16 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <p className="micro-label">ELO MEBEL · ALMATY</p>
            <p className="max-w-xs text-[14px] leading-relaxed text-muted">
              Архитектурная корпусная и мягкая мебель на заказ под ключ за 15–18 дней.
              Станочная присадка ЧПУ ±0.1 мм и рассрочка Kaspi / Jusan 0-0-24.
            </p>
          </div>

          <div className="space-y-3">
            <p className="micro-label">Навигация</p>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <Link href="/#specs" className="text-ink transition-colors hover:text-accent">
                  Архитектура 3D
                </Link>
              </li>
              <li>
                <Link href="/#bento" className="text-ink transition-colors hover:text-accent">
                  Флагманская коллекция
                </Link>
              </li>
              <li>
                <Link href="/#catalog" className="text-ink transition-colors hover:text-accent">
                  Избранное недели
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-ink transition-colors hover:text-accent">
                  Панель управления (Dashboard)
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="micro-label">Категории</p>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <Link href="/product/gola-quartz-kitchen" className="text-ink transition-colors hover:text-accent">
                  Кухни Gola &amp; Кварц
                </Link>
              </li>
              <li>
                <Link href="/product/monolith-lounge" className="text-ink transition-colors hover:text-accent">
                  Monolith Lounge 01
                </Link>
              </li>
              <li>
                <Link href="/product/bronze-vitrine-wardrobe" className="text-ink transition-colors hover:text-accent">
                  Гардеробные со стеклом
                </Link>
              </li>
              <li>
                <Link href="/product/atelier-panel-bed" className="text-ink transition-colors hover:text-accent">
                  Интерьерные кровати
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="micro-label">Контакты · Алматы</p>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <a
                  href="https://wa.me/77762010051"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-ink transition-colors hover:text-accent"
                >
                  +7 (776) 201-00-51 · WhatsApp
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/elo_mebel.kz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-ink transition-colors hover:text-accent"
                >
                  @elo_mebel.kz · Instagram
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </li>
              <li className="text-muted">г. Алматы · Ежедневно 09:00 – 21:00</li>
            </ul>
          </div>
        </div>

        {/* Monumental Full-Width Brand Wordmark */}
        <div className="overflow-hidden border-t border-hairline py-6 md:py-10">
          <div
            aria-hidden="true"
            className="select-none whitespace-nowrap text-center font-display text-[13.5vw] font-bold uppercase leading-[0.86] tracking-[-0.045em] text-ink/90 xl:text-[184px]"
          >
            ELO MEBEL
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline py-6 text-[12px] text-muted">
          <span>© 2026 ELO MEBEL (@elo_mebel.kz). Все права защищены.</span>
          <span className="tabular-nums uppercase tracking-[0.1em]">
            Almaty · 43.2220° N, 76.8512° E
          </span>
        </div>
      </div>
    </footer>
  );
}
