'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, CreditCard, ShieldCheck, Truck } from 'lucide-react';
import { formatKZT, OrderRecord, PRODUCTS } from '@/data/products';
import { getCartTotals, useStore } from '@/store/useStore';

const EASE = [0.22, 1, 0.36, 1] as const;

export default function CheckoutPage() {
  const { cart, placeOrder, addToCart } = useStore();
  const totals = getCartTotals(cart);

  const [fullName, setFullName] = useState('Алия Сагындыкова');
  const [phone, setPhone] = useState('+7 (701) 555-42-18');
  const [district, setDistrict] = useState('ЖК Esentai City · Алматы');
  const [address, setAddress] = useState('пр. Аль-Фараби, 77/8, кв. 42');
  const [deliverySpeed, setDeliverySpeed] = useState<'Standard' | 'Express'>('Standard');
  const [paymentMethod, setPaymentMethod] = useState<'kaspi' | 'jusan' | 'card'>('kaspi');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const shippingFee = deliverySpeed === 'Express' ? 45000 : 0;
  const grandTotal = totals.total + shippingFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const order = placeOrder({
      customer: fullName.trim(),
      district: district.trim(),
      deliverySpeed,
      total: grandTotal,
    });
    setConfirmedOrder(order);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (confirmedOrder) {
    return (
      <div className="flex min-h-[calc(100svh-72px)] items-center justify-center bg-alabaster px-5 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="w-full max-w-lg rounded-bento border border-hairline bg-white p-8 text-center md:p-10"
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.1, ease: EASE }}
            className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#1D7A46] text-white"
          >
            <Check className="h-8 w-8" strokeWidth={2.6} />
          </motion.div>

          <span className="micro-label mt-6 block text-[#1D7A46]">
            Заказ подтверждён · {confirmedOrder.id}
          </span>
          <h1 className="editorial-heading mt-2 font-display text-3xl font-bold text-ink">
            Спасибо, {confirmedOrder.customer.split(' ')[0]}.
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Технолог ELO MEBEL свяжется с вами в течение 15 минут для подтверждения времени
            бесплатного лазерного замера в Алматы.
          </p>

          <div className="mt-6 space-y-2 rounded-2xl border border-hairline bg-alabaster p-4 text-left text-[13px]">
            <div className="flex justify-between">
              <span className="text-muted">Состав заказа</span>
              <span className="font-semibold text-ink">{confirmedOrder.itemsSummary}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Локация</span>
              <span className="font-medium text-ink">{confirmedOrder.district}</span>
            </div>
            <div className="flex justify-between border-t border-hairline pt-2">
              <span className="text-muted">Итого</span>
              <span className="font-display text-[15px] font-bold text-ink tabular-nums">
                {formatKZT(confirmedOrder.total)}
              </span>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
            <Link
              href="/dashboard"
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-ink px-6 text-[14px] font-semibold text-alabaster transition-colors hover:bg-accent"
            >
              <span>Открыть в Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/"
              className="inline-flex h-12 flex-1 items-center justify-center rounded-full border border-hairline bg-white px-6 text-[14px] font-semibold text-ink transition-colors hover:border-ink"
            >
              На главную
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-alabaster py-12 md:py-16">
      <div className="mx-auto max-w-[1380px] px-5 md:px-10">
        <Link
          href="/#catalog"
          className="inline-flex items-center gap-2 text-[13px] font-medium text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Вернуться в каталог</span>
        </Link>

        <div className="mt-5 mb-10">
          <span className="micro-label">Оформление заказа · ELO MEBEL</span>
          <h1 className="editorial-heading mt-2 font-display text-4xl font-bold text-ink md:text-5xl">
            Почти ваше.
          </h1>
        </div>

        {cart.length === 0 ? (
          <div className="rounded-bento border border-hairline bg-white p-10 text-center">
            <p className="text-lg font-semibold text-ink">В корзине пока нет предметов</p>
            <p className="mt-2 text-sm text-muted">
              Добавьте флагманское кресло Monolith Lounge 01 в 1 клик или выберите мебель в каталоге.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => addToCart(PRODUCTS[0], PRODUCTS[0].swatches[0], 1)}
                className="inline-flex h-12 items-center rounded-full bg-ink px-6 text-[14px] font-semibold text-alabaster hover:bg-accent"
              >
                Добавить Monolith Lounge 01
              </button>
              <Link
                href="/#catalog"
                className="inline-flex h-12 items-center rounded-full border border-hairline bg-white px-6 text-[14px] font-semibold text-ink hover:border-ink"
              >
                Перейти в каталог
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Numbered Steps 1, 2, 3 */}
            <div className="space-y-5 lg:col-span-7">
              {/* Step 1: Delivery Address */}
              <section className="rounded-bento border border-hairline bg-white p-6 md:p-8">
                <div className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-[13px] font-bold text-alabaster tabular-nums">
                    1
                  </span>
                  <h2 className="font-display text-xl font-bold text-ink">Delivery address</h2>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-name" className="micro-label block">
                      Имя и фамилия
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-2 h-12 w-full rounded-2xl border border-hairline bg-alabaster px-4 text-[14px] text-ink outline-none focus:border-ink"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-phone" className="micro-label block">
                      Телефон / WhatsApp
                    </label>
                    <input
                      id="c-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-2 h-12 w-full rounded-2xl border border-hairline bg-alabaster px-4 text-[14px] text-ink outline-none focus:border-ink"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-district" className="micro-label block">
                      ЖК / Район (Алматы)
                    </label>
                    <input
                      id="c-district"
                      type="text"
                      required
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="mt-2 h-12 w-full rounded-2xl border border-hairline bg-alabaster px-4 text-[14px] text-ink outline-none focus:border-ink"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-address" className="micro-label block">
                      Улица, дом, квартира
                    </label>
                    <input
                      id="c-address"
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="mt-2 h-12 w-full rounded-2xl border border-hairline bg-alabaster px-4 text-[14px] text-ink outline-none focus:border-ink"
                    />
                  </div>
                </div>
              </section>

              {/* Step 2: Delivery Speed */}
              <section className="rounded-bento border border-hairline bg-white p-6 md:p-8">
                <div className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-[13px] font-bold text-alabaster tabular-nums">
                    2
                  </span>
                  <h2 className="font-display text-xl font-bold text-ink">Delivery speed</h2>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setDeliverySpeed('Standard')}
                    className={`flex flex-col rounded-[20px] border p-5 text-left transition-colors ${
                      deliverySpeed === 'Standard'
                        ? 'border-ink bg-alabaster'
                        : 'border-hairline bg-white hover:border-ink/40'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="inline-flex items-center gap-2 font-semibold text-ink">
                        <Truck className="h-4 w-4 text-accent" />
                        Standard
                      </span>
                      <span className="tabular-nums text-[13px] font-bold text-[#1D7A46]">
                        Бесплатно
                      </span>
                    </div>
                    <span className="mt-2 text-[13px] text-muted">
                      15–18 календарных дней · замер, доставка и чистый монтаж
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliverySpeed('Express')}
                    className={`flex flex-col rounded-[20px] border p-5 text-left transition-colors ${
                      deliverySpeed === 'Express'
                        ? 'border-ink bg-alabaster'
                        : 'border-hairline bg-white hover:border-ink/40'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="inline-flex items-center gap-2 font-semibold text-ink">
                        <Truck className="h-4 w-4 text-accent" />
                        Express
                      </span>
                      <span className="tabular-nums text-[13px] font-bold text-ink">
                        +{formatKZT(45000)}
                      </span>
                    </div>
                    <span className="mt-2 text-[13px] text-muted">
                      Приоритетная линия ЧПУ · готовность и установка за 10 дней
                    </span>
                  </button>
                </div>
              </section>

              {/* Step 3: Payment */}
              <section className="rounded-bento border border-hairline bg-white p-6 md:p-8">
                <div className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-[13px] font-bold text-alabaster tabular-nums">
                    3
                  </span>
                  <h2 className="font-display text-xl font-bold text-ink">Payment</h2>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {(
                    [
                      ['kaspi', 'Kaspi 0-0-24', 'Рассрочка 0%'],
                      ['jusan', 'Jusan 0-0-24', 'Без переплат'],
                      ['card', 'Карта / Счёт', 'Visa · Mastercard'],
                    ] as const
                  ).map(([id, title, sub]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPaymentMethod(id)}
                      className={`rounded-[18px] border p-4 text-left transition-colors ${
                        paymentMethod === id
                          ? 'border-ink bg-alabaster'
                          : 'border-hairline bg-white hover:border-ink/40'
                      }`}
                    >
                      <CreditCard className="h-4 w-4 text-accent" />
                      <div className="mt-2.5 text-[14px] font-semibold text-ink">{title}</div>
                      <div className="text-[12px] text-muted">{sub}</div>
                    </button>
                  ))}
                </div>
              </section>
            </div>

            {/* Right: Sticky Order Summary */}
            <aside className="lg:col-span-5">
              <div className="sticky top-24 rounded-bento border border-hairline bg-white p-6 md:p-8">
                <span className="micro-label">Order summary</span>
                <h2 className="mt-1 font-display text-xl font-bold text-ink tabular-nums">
                  Ваш заказ ({totals.count})
                </h2>

                <ul className="mt-5 divide-y divide-hairline">
                  {cart.map((item) => (
                    <li key={item.key} className="flex items-center gap-3.5 py-3.5">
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
                        <div className="truncate text-[14px] font-semibold text-ink">
                          {item.name}
                        </div>
                        <div className="text-[12px] text-muted">
                          {item.swatch.name} · ×{item.quantity}
                        </div>
                      </div>
                      <div className="tabular-nums text-[14px] font-semibold text-ink">
                        {formatKZT(item.price * item.quantity)}
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 space-y-2.5 border-t border-hairline pt-5 text-[14px]">
                  <div className="flex justify-between text-muted">
                    <span>Товары</span>
                    <span className="tabular-nums text-ink">{formatKZT(totals.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-muted">
                    <span>Доставка и монтаж ({deliverySpeed})</span>
                    <span className="tabular-nums text-ink">
                      {shippingFee === 0 ? 'Бесплатно' : formatKZT(shippingFee)}
                    </span>
                  </div>
                  {totals.hasVip && (
                    <div className="flex justify-between text-accent">
                      <span>VIP-скидка −5%</span>
                      <span className="tabular-nums font-semibold">
                        −{formatKZT(totals.discount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-hairline pt-3 text-[18px] font-bold text-ink">
                    <span>К оплате</span>
                    <span className="tabular-nums">{formatKZT(grandTotal)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-6 text-[14px] font-semibold text-alabaster transition-colors hover:bg-accent"
                >
                  <span>Place order</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <p className="mt-4 flex items-center justify-center gap-2 text-[12px] text-muted">
                  <ShieldCheck className="h-4 w-4 text-[#1D7A46]" />
                  <span>Официальный договор и гарантия 36 месяцев</span>
                </p>
              </div>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
