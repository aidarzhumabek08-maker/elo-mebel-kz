'use client';

import React from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatKZT } from '@/data/products';
import { getCartTotals, useStore, VIP_THRESHOLD } from '@/store/useStore';

const EASE = [0.22, 1, 0.36, 1] as const;

export function CartDrawer() {
  const { cart, isBagOpen, closeBag, updateQuantity, removeFromCart } = useStore();
  const { count, subtotal, hasVip, discount, total, toVip } = getCartTotals(cart);
  const vipPct = Math.min(100, Math.round((subtotal / VIP_THRESHOLD) * 100));

  return (
    <AnimatePresence>
      {isBagOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            onClick={closeBag}
            className="fixed inset-0 z-50 bg-ink/35 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.45, ease: EASE }}
            aria-label="Корзина"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[440px] flex-col border-l border-hairline bg-alabaster"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-hairline px-6 py-5">
              <div>
                <p className="micro-label">Ваша корзина</p>
                <h2 className="mt-1 font-display text-xl font-bold tracking-[-0.02em] text-ink tabular-nums">
                  Bag ({count})
                </h2>
              </div>
              <button
                type="button"
                onClick={closeBag}
                aria-label="Закрыть корзину"
                className="grid h-10 w-10 place-items-center rounded-full border border-hairline bg-white text-ink transition-colors hover:border-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* VIP 5% Progress Meter */}
            <div className="border-b border-hairline bg-white px-6 py-3.5">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-muted">
                  {hasVip ? (
                    <span className="font-semibold text-ink">
                      VIP-скидка −5% активирована (−{formatKZT(discount)})
                    </span>
                  ) : (
                    <>
                      До VIP-скидки −5%: <strong className="tabular-nums text-ink">{formatKZT(toVip)}</strong>
                    </>
                  )}
                </span>
                <span className="tabular-nums font-semibold text-accent">
                  {hasVip ? '−5%' : `${vipPct}%`}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-hairline">
                <motion.div
                  initial={false}
                  animate={{ width: `${vipPct}%` }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className="h-full rounded-full bg-accent"
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="grid h-14 w-14 place-items-center rounded-full bg-white text-muted border border-hairline">
                    <ShoppingBag className="h-6 w-6" strokeWidth={1.6} />
                  </div>
                  <p className="mt-4 text-[16px] font-semibold text-ink">Корзина пока пуста</p>
                  <p className="mt-1.5 max-w-[240px] text-[13px] text-muted">
                    Выберите архитектурные предметы из каталога, чтобы собрать смету.
                  </p>
                  <button
                    type="button"
                    onClick={closeBag}
                    className="mt-6 inline-flex h-11 items-center rounded-full bg-ink px-6 text-[13px] font-medium text-alabaster"
                  >
                    Перейти к каталогу
                  </button>
                </div>
              ) : (
                <ul className="space-y-4">
                  <AnimatePresence initial={false}>
                    {cart.map((item) => (
                      <motion.li
                        key={item.key}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 24 }}
                        transition={{ duration: 0.35, ease: EASE }}
                        className="flex gap-4 rounded-[20px] border border-hairline bg-white p-3.5"
                      >
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={closeBag}
                          className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl"
                          style={{ backgroundColor: item.backdrop }}
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <Link
                                href={`/product/${item.slug}`}
                                onClick={closeBag}
                                className="block truncate text-[14px] font-semibold text-ink hover:text-accent"
                              >
                                {item.name}
                              </Link>
                              <div className="mt-1 flex items-center gap-1.5 text-[12px] text-muted">
                                <span
                                  className="inline-block h-3 w-3 rounded-full border border-ink/15"
                                  style={{ backgroundColor: item.swatch.hex }}
                                />
                                <span className="truncate">{item.swatch.name}</span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.key)}
                              aria-label="Удалить товар"
                              className="text-muted transition-colors hover:text-accent"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex h-8 items-center rounded-full border border-hairline bg-alabaster px-1">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.key, -1)}
                                aria-label="Уменьшить количество"
                                className="grid h-6 w-6 place-items-center rounded-full text-ink hover:bg-white"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center text-[13px] font-semibold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.key, 1)}
                                aria-label="Увеличить количество"
                                className="grid h-6 w-6 place-items-center rounded-full text-ink hover:bg-white"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="tabular-nums text-[14px] font-semibold text-ink">
                              {formatKZT(item.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {/* Footer Checkout CTA */}
            {cart.length > 0 && (
              <div className="border-t border-hairline bg-white px-6 py-5">
                <div className="space-y-2 text-[14px]">
                  <div className="flex justify-between text-muted">
                    <span>Подытог</span>
                    <span className="tabular-nums text-ink">{formatKZT(subtotal)}</span>
                  </div>
                  {hasVip && (
                    <div className="flex justify-between text-accent">
                      <span>VIP-скидка −5%</span>
                      <span className="tabular-nums font-semibold">−{formatKZT(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-hairline pt-2.5 text-[16px] font-bold text-ink">
                    <span>Итого</span>
                    <span className="tabular-nums">{formatKZT(total)}</span>
                  </div>
                  <p className="text-[12px] text-muted tabular-nums">
                    Kaspi / Jusan 0-0-24: от {formatKZT(Math.round(total / 24))} / мес
                  </p>
                </div>

                <Link
                  href="/checkout"
                  onClick={closeBag}
                  className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-6 text-[14px] font-semibold text-alabaster transition-colors hover:bg-accent"
                >
                  <span>Оформить заказ</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
