'use client';

import React from 'react';
import { motion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;

export function ManifestoBand() {
  return (
    <section className="relative z-30 bg-graphite py-28 text-alabaster md:py-36">
      <div className="mx-auto max-w-[1040px] px-5 text-center md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <span className="micro-label text-alabaster/55">
            Философия ELO MEBEL · Алматы
          </span>

          <h2 className="editorial-heading mt-6 font-display text-[clamp(2rem,4.8vw,4.1rem)] font-bold text-alabaster">
            Мы создаём не просто мебель — мы проектируем тишину, геометрию и долговечность
            вашего пространства.
          </h2>

          <p className="mx-auto mt-7 max-w-2xl text-[16px] leading-relaxed text-alabaster/65">
            Каждое изделие проходит путь от лазерного 3D-сканирования до прецизионной
            станочной присадки ЧПУ. Без визуального шума, без задержек сроков и без компромиссов
            в тактильности материалов.
          </p>

          <div className="mt-12 grid grid-cols-2 gap-6 border-t border-white/10 pt-10 sm:grid-cols-4">
            <div>
              <div className="font-display text-3xl font-bold text-alabaster tabular-nums">
                13 944+
              </div>
              <div className="mt-1 text-[12px] text-alabaster/55">Подписчиков @elo_mebel.kz</div>
            </div>
            <div>
              <div className="font-display text-3xl font-bold text-alabaster tabular-nums">
                353+
              </div>
              <div className="mt-1 text-[12px] text-alabaster/55">Реализованных интерьеров</div>
            </div>
            <div>
              <div className="font-display text-3xl font-bold text-alabaster tabular-nums">
                15–18
              </div>
              <div className="mt-1 text-[12px] text-alabaster/55">Календарных дней под ключ</div>
            </div>
            <div>
              <div className="font-display text-3xl font-bold text-accent tabular-nums">−5%</div>
              <div className="mt-1 text-[12px] text-alabaster/55">VIP-скидка от 3 млн ₸</div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
