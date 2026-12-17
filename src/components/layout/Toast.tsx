'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '@/store/useStore';

const EASE = [0.22, 1, 0.36, 1] as const;

export function Toast() {
  const { toast, dismissToast, openBag } = useStore();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.35, ease: EASE }}
            role="status"
            aria-live="polite"
            className="pointer-events-auto flex items-center gap-3.5 rounded-full border border-white/10 bg-graphite px-5 py-3 text-[13px] font-medium text-alabaster"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" />
            <span>{toast.title}</span>
            {toast.actionLabel && (
              <button
                type="button"
                onClick={() => {
                  dismissToast();
                  openBag();
                }}
                className="ml-1 rounded-full bg-white/12 px-3 py-1 text-[12px] font-semibold text-alabaster transition-colors hover:bg-accent"
              >
                {toast.actionLabel}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
