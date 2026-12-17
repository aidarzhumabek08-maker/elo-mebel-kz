'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { FAQ_ITEMS } from '@/data/products';

const EASE = [0.22, 1, 0.36, 1] as const;

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="border-t border-hairline bg-alabaster py-24 md:py-28">
      <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-12 px-5 lg:grid-cols-12 md:px-10">
        <div className="lg:col-span-4">
          <span className="micro-label">Вопросы и ответы</span>
          <h2 className="editorial-heading mt-3 font-display text-3xl font-bold text-ink md:text-4xl">
            Частые вопросы о заказе
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">
            Прозрачные сроки, официальная гарантия и европейские материалы — отвечаем на
            главные вопросы перед замером.
          </p>
        </div>

        <div className="border-t border-hairline lg:col-span-8">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="border-b border-hairline">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="micro-label tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="font-display text-[17px] font-semibold text-ink md:text-[19px]">
                      {item.q}
                    </span>
                  </div>

                  {/* Square + / × button filled with #FF5500 when open */}
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-[12px] border transition-colors duration-300 ${
                      isOpen
                        ? 'border-accent bg-accent text-white'
                        : 'border-hairline bg-white text-ink hover:border-ink'
                    }`}
                  >
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.35, ease: EASE }}
                    >
                      <Plus className="h-4 w-4" strokeWidth={2.2} />
                    </motion.span>
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <p className="pb-6 pl-9 pr-4 text-[15px] leading-relaxed text-muted">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
