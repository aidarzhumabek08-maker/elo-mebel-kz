'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { formatKZT, PRODUCTS } from '@/data/products';
import { getCartTotals, useStore } from '@/store/useStore';

const EASE = [0.22, 1, 0.36, 1] as const;

const NAV_LINKS = [
  { href: '/#specs', label: 'Архитектура' },
  { href: '/#bento', label: 'Коллекция' },
  { href: '/#catalog', label: 'Каталог' },
  { href: '/#faq', label: 'FAQ' },
  { href: '/dashboard', label: 'Dashboard' },
];

export function Navbar() {
  const pathname = usePathname();
  const { cart, openBag, isSearchOpen, openSearch, closeSearch } = useStore();
  const { count } = getCartTotals(cart);
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS.slice(0, 4);
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [query]);

  if (pathname?.startsWith('/dashboard')) {
    return null;
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-hairline bg-alabaster/85 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-[1380px] items-center justify-between gap-4 px-5 md:px-10">
          {/* Left: Brand Mark */}
          <Link href="/" className="group flex shrink-0 items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-alabaster transition-transform duration-300 group-hover:scale-105">
              <svg width="20" height="20" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <path
                  d="M7 7H25V10.6H10.8V14.2H20.4V17.8H10.8V21.4H25V25H7V7Z"
                  fill="currentColor"
                />
                <rect x="21.6" y="14.2" width="3.4" height="3.6" fill="#FF5500" />
              </svg>
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-[15px] font-bold tracking-[0.06em] text-ink">
                ELO MEBEL
              </span>
              <span className="mt-1 text-[10px] uppercase tracking-[0.14em] text-muted">
                Almaty · Studio
              </span>
            </span>
          </Link>

          {/* Center: Clean Editorial Navigation */}
          <nav className="hidden items-center gap-8 lg:flex" aria-label="Основная навигация">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-[14px] font-medium text-muted transition-colors duration-300 hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right: Search & Pill Bag (N) */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Поиск по каталогу"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-hairline bg-white text-ink transition-colors duration-300 hover:border-ink"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={openBag}
              className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-ink px-4 text-[14px] font-medium text-alabaster transition-colors duration-300 hover:bg-[#2a2a29] sm:px-5"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={1.8} />
              <span className="tabular-nums">Bag ({count})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Меню"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-hairline bg-white text-ink lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Nav Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="overflow-hidden border-t border-hairline bg-alabaster lg:hidden"
            >
              <div className="flex flex-col gap-1 px-5 py-4">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-3 text-[15px] font-medium text-ink transition-colors hover:bg-white"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Live Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeSearch}
            className="fixed inset-0 z-50 flex items-start justify-center bg-ink/40 px-4 pt-24 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.35, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl overflow-hidden rounded-bento border border-hairline bg-white"
            >
              <div className="flex items-center gap-3 border-b border-hairline px-5 py-4">
                <Search className="h-5 w-5 text-muted" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Поиск: кресло, кухня, диван, гардеробная..."
                  className="w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-muted"
                />
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Закрыть поиск"
                  className="grid h-8 w-8 place-items-center rounded-full hover:bg-alabaster"
                >
                  <X className="h-4 w-4 text-muted" />
                </button>
              </div>
              <div className="max-h-[380px] divide-y divide-hairline overflow-y-auto">
                {results.length === 0 ? (
                  <p className="p-6 text-center text-sm text-muted">
                    По запросу «{query}» ничего не найдено.
                  </p>
                ) : (
                  results.map((item) => (
                    <Link
                      key={item.id}
                      href={`/product/${item.slug}`}
                      onClick={closeSearch}
                      className="flex items-center gap-4 p-4 transition-colors hover:bg-alabaster"
                    >
                      <div
                        className="h-14 w-14 shrink-0 overflow-hidden rounded-xl"
                        style={{ backgroundColor: item.backdrop }}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[15px] font-semibold text-ink">
                          {item.name}
                        </div>
                        <div className="truncate text-[13px] text-muted">{item.subtitle}</div>
                      </div>
                      <div className="tabular-nums text-[14px] font-semibold text-ink">
                        {formatKZT(item.price)}
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
