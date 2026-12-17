'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BarChart3,
  Check,
  ExternalLink,
  Package,
  ShoppingBag,
  Store,
  Truck,
} from 'lucide-react';
import { formatKZT, OrderRecord, PRODUCTS, REVENUE_30D } from '@/data/products';
import { useStore } from '@/store/useStore';

const EASE = [0.22, 1, 0.36, 1] as const;

type DashTab = 'overview' | 'orders' | 'products';

const STATUS_STYLE: Record<OrderRecord['status'], string> = {
  Paid: 'bg-[#E7EFF6] text-[#1D4E89]',
  Packing: 'bg-[#F3ECE1] text-[#8A5A17]',
  Shipped: 'bg-[#FFF0E8] text-[#FF5500]',
  Delivered: 'bg-[#E8EDE6] text-[#1D6B3F]',
};

function MiniSparkline({ points, accent = false }: { points: number[]; accent?: boolean }) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = Math.max(1, max - min);
  const d = points
    .map((val, idx) => {
      const x = (idx / (points.length - 1)) * 96;
      const y = 26 - ((val - min) / range) * 22;
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg width="96" height="30" viewBox="0 0 96 30" fill="none" aria-hidden="true">
      <path
        d={d}
        stroke={accent ? '#FF5500' : '#141414'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function DashboardPage() {
  const { orders, markOrderShipped } = useStore();
  const [activeTab, setActiveTab] = useState<DashTab>('overview');
  const [metric, setMetric] = useState<'revenue' | 'orders'>('revenue');
  const [hoveredIdx, setHoveredIdx] = useState<number>(REVENUE_30D.length - 1);

  const liveRevenue = useMemo(() => {
    const base = REVENUE_30D.reduce((s, d) => s + d.revenue, 0);
    const extraOrders = orders.filter((o) => o.date.startsWith('Сегодня'));
    return base + extraOrders.reduce((s, o) => s + o.total, 0);
  }, [orders]);

  const avgOrder = useMemo(() => {
    if (!orders.length) return 0;
    return Math.round(orders.reduce((s, o) => s + o.total, 0) / orders.length);
  }, [orders]);

  const chartSeries = useMemo(() => {
    const extraCount = orders.filter((o) => o.date.startsWith('Сегодня')).length;
    const extraRev = orders
      .filter((o) => o.date.startsWith('Сегодня'))
      .reduce((s, o) => s + o.total, 0);
    return REVENUE_30D.map((d, idx) =>
      idx === REVENUE_30D.length - 1
        ? { ...d, revenue: d.revenue + extraRev, orders: d.orders + extraCount }
        : d
    );
  }, [orders]);

  // Smooth SVG path geometry for 30-day chart
  const chartW = 760;
  const chartH = 220;
  const padX = 16;
  const padY = 20;
  const values = chartSeries.map((d) => (metric === 'revenue' ? d.revenue : d.orders));
  const maxVal = Math.max(...values, 1);

  const coords = chartSeries.map((d, idx) => {
    const x = padX + (idx / (chartSeries.length - 1)) * (chartW - padX * 2);
    const val = metric === 'revenue' ? d.revenue : d.orders;
    const y = chartH - padY - (val / maxVal) * (chartH - padY * 2);
    return { x, y, ...d };
  });

  const linePath = coords
    .map((pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = coords[i - 1];
      const cx = (prev.x + pt.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    })
    .join(' ');

  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${chartH - padY} L ${coords[0].x} ${chartH - padY} Z`;
  const activePoint = coords[hoveredIdx] || coords[coords.length - 1];

  const kpis = [
    {
      label: 'Выручка · 30д',
      value: formatKZT(liveRevenue),
      delta: '+18.4%',
      spark: [12, 18, 15, 24, 21, 31, 29, 42, 48],
      accent: true,
    },
    {
      label: 'Заказы',
      value: String(orders.length),
      delta: '+3 / нед.',
      spark: [4, 5, 4, 6, 7, 6, 8, 9, orders.length + 4],
    },
    {
      label: 'Средний чек',
      value: formatKZT(avgOrder),
      delta: '+6.2%',
      spark: [62, 68, 65, 74, 71, 79, 82, 85, 90],
    },
    {
      label: 'Конверсия 3D',
      value: '4.8%',
      delta: '+0.9 п.п.',
      spark: [3.1, 3.3, 3.5, 3.4, 3.9, 4.1, 4.3, 4.6, 4.8],
    },
  ];

  return (
    <div className="min-h-screen bg-alabaster text-ink">
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        {/* Left Sidebar */}
        <aside className="border-b border-hairline bg-white p-5 lg:min-h-screen lg:w-[250px] lg:shrink-0 lg:border-b-0 lg:border-r lg:p-6">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-alabaster">
              <svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <path
                  d="M7 7H25V10.6H10.8V14.2H20.4V17.8H10.8V21.4H25V25H7V7Z"
                  fill="currentColor"
                />
                <rect x="21.6" y="14.2" width="3.4" height="3.6" fill="#FF5500" />
              </svg>
            </span>
            <div>
              <div className="font-display text-[15px] font-bold tracking-[0.05em]">ELO MEBEL</div>
              <div className="text-[10px] uppercase tracking-[0.12em] text-muted">Studio Ops</div>
            </div>
          </Link>

          <nav className="mt-6 flex gap-2 overflow-x-auto lg:mt-8 lg:flex-col">
            {(
              [
                ['overview', 'Overview', BarChart3],
                ['orders', 'Orders', ShoppingBag],
                ['products', 'Products', Package],
              ] as const
            ).map(([id, label, Icon]) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex h-11 shrink-0 items-center gap-3 rounded-full px-4 text-[14px] font-medium transition-colors lg:w-full ${
                    isActive
                      ? 'bg-ink text-alabaster'
                      : 'text-muted hover:bg-alabaster hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                  {id === 'orders' && (
                    <span
                      className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                        isActive ? 'bg-accent text-white' : 'bg-alabaster text-ink'
                      }`}
                    >
                      {orders.length}
                    </span>
                  )}
                </button>
              );
            })}

            <Link
              href="/"
              className="inline-flex h-11 shrink-0 items-center gap-3 rounded-full border border-hairline px-4 text-[14px] font-medium text-ink transition-colors hover:border-ink lg:mt-4 lg:w-full"
            >
              <Store className="h-4 w-4 text-accent" />
              <span>Storefront</span>
              <ExternalLink className="ml-auto h-3.5 w-3.5 text-muted" />
            </Link>
          </nav>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 p-5 md:p-8 lg:p-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="micro-label">Almaty Studio · Live Sync</span>
              <h1 className="editorial-heading mt-1 font-display text-3xl font-bold text-ink md:text-4xl">
                {activeTab === 'overview'
                  ? 'Overview'
                  : activeTab === 'orders'
                  ? 'Orders'
                  : 'Products'}
              </h1>
            </div>

            <Link
              href="/checkout"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[13px] font-semibold text-alabaster transition-colors hover:bg-accent"
            >
              <span>Тест заказа из Checkout</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          {/* 4 KPI Cards with Mini-Sparklines */}
          {activeTab !== 'products' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {kpis.map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-bento border border-hairline bg-white p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="micro-label truncate">{kpi.label}</span>
                    <span className="shrink-0 whitespace-nowrap rounded-full bg-[#E8EDE6] px-2.5 py-0.5 text-[11px] font-semibold text-[#1D6B3F] tabular-nums">
                      {kpi.delta}
                    </span>
                  </div>
                  <div className="mt-4 flex items-end justify-between gap-2">
                    <span className="whitespace-nowrap font-display text-[20px] font-bold tracking-[-0.02em] text-ink tabular-nums xl:text-[21px]">
                      {kpi.value}
                    </span>
                    <div className="shrink-0">
                      <MiniSparkline points={kpi.spark} accent={kpi.accent} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Interactive 30-Day Revenue / Orders Chart with Dark Hover Tooltip */}
          {activeTab === 'overview' && (
            <section className="mt-6 rounded-bento border border-hairline bg-white p-6 md:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="micro-label">Динамика за 30 дней</span>
                  <h2 className="mt-1 font-display text-xl font-bold text-ink">
                    {metric === 'revenue' ? 'Выручка студии (₸)' : 'Количество заказов'}
                  </h2>
                </div>

                <div className="inline-flex rounded-full border border-hairline bg-alabaster p-1">
                  <button
                    type="button"
                    onClick={() => setMetric('revenue')}
                    className={`h-9 rounded-full px-4 text-[12px] font-semibold transition-colors ${
                      metric === 'revenue' ? 'bg-ink text-alabaster' : 'text-muted hover:text-ink'
                    }`}
                  >
                    Выручка
                  </button>
                  <button
                    type="button"
                    onClick={() => setMetric('orders')}
                    className={`h-9 rounded-full px-4 text-[12px] font-semibold transition-colors ${
                      metric === 'orders' ? 'bg-ink text-alabaster' : 'text-muted hover:text-ink'
                    }`}
                  >
                    Заказы
                  </button>
                </div>
              </div>

              <div className="relative">
                {/* Dark Floating Hover Tooltip */}
                <motion.div
                  key={`${metric}-${hoveredIdx}`}
                  initial={{ opacity: 0.7, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  className="mb-4 inline-flex items-center gap-3 rounded-2xl bg-graphite px-4 py-2.5 text-[13px] text-alabaster"
                >
                  <span className="h-2 w-2 rounded-full bg-accent" />
                  <span className="text-alabaster/65">{activePoint.day}</span>
                  <strong className="font-display tabular-nums">
                    {metric === 'revenue'
                      ? formatKZT(activePoint.revenue)
                      : `${activePoint.orders} заказ(ов)`}
                  </strong>
                </motion.div>

                <div className="w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${chartW} ${chartH + 24}`}
                    className="h-[240px] w-full min-w-[540px]"
                    role="img"
                    aria-label="График выручки за 30 дней"
                  >
                    <defs>
                      <linearGradient id="eloAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FF5500" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#FF5500" stopOpacity="0.01" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal architectural gridlines */}
                    {[0.25, 0.5, 0.75, 1].map((step) => {
                      const y = chartH - padY - step * (chartH - padY * 2);
                      return (
                        <line
                          key={step}
                          x1={padX}
                          x2={chartW - padX}
                          y1={y}
                          y2={y}
                          stroke="#E5E3DD"
                          strokeDasharray="4 4"
                        />
                      );
                    })}

                    <path d={areaPath} fill="url(#eloAreaGrad)" />
                    <path
                      d={linePath}
                      fill="none"
                      stroke="#141414"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />

                    {/* Vertical active guideline */}
                    <line
                      x1={activePoint.x}
                      x2={activePoint.x}
                      y1={padY}
                      y2={chartH - padY}
                      stroke="#FF5500"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />

                    {/* Interactive Data Points */}
                    {coords.map((pt, idx) => {
                      const isHovered = idx === hoveredIdx;
                      return (
                        <g
                          key={pt.day}
                          onMouseEnter={() => setHoveredIdx(idx)}
                          onClick={() => setHoveredIdx(idx)}
                          className="cursor-pointer"
                        >
                          <rect
                            x={pt.x - 22}
                            y={0}
                            width={44}
                            height={chartH}
                            fill="transparent"
                          />
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={isHovered ? 6 : 3.5}
                            fill={isHovered ? '#FF5500' : '#FFFFFF'}
                            stroke={isHovered ? '#141414' : '#141414'}
                            strokeWidth="2"
                          />
                          {idx % 2 === 0 && (
                            <text
                              x={pt.x}
                              y={chartH + 14}
                              textAnchor="middle"
                              fontSize="11"
                              fill="#6E6D6A"
                            >
                              {pt.day}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
            </section>
          )}

          {/* Orders Table with Live Sync from Checkout & Mark shipped button */}
          {activeTab !== 'products' && (
            <section className="mt-6 overflow-hidden rounded-bento border border-hairline bg-white">
              <div className="flex items-center justify-between border-b border-hairline px-6 py-5">
                <div>
                  <span className="micro-label">Синхронизация с Checkout</span>
                  <h2 className="mt-1 font-display text-xl font-bold text-ink">
                    Последние заказы
                  </h2>
                </div>
                <span className="micro-label tabular-nums">{orders.length} записей</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[740px] border-collapse text-left text-[14px]">
                  <thead>
                    <tr className="border-b border-hairline bg-alabaster/70 text-[11px] uppercase tracking-[0.1em] text-muted">
                      <th className="px-6 py-3.5 font-medium">Заказ</th>
                      <th className="px-4 py-3.5 font-medium">Клиент</th>
                      <th className="px-4 py-3.5 font-medium">Состав</th>
                      <th className="px-4 py-3.5 font-medium">Сумма</th>
                      <th className="px-4 py-3.5 font-medium">Статус</th>
                      <th className="px-6 py-3.5 text-right font-medium">Действие</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {orders.map((order) => (
                      <tr key={order.id} className="transition-colors hover:bg-alabaster/50">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-ink tabular-nums">{order.id}</div>
                          <div className="text-[12px] text-muted">{order.date}</div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="font-medium text-ink">{order.customer}</div>
                          <div className="text-[12px] text-muted">{order.district}</div>
                        </td>
                        <td className="max-w-[240px] truncate px-4 py-4 text-muted">
                          {order.itemsSummary}
                        </td>
                        <td className="px-4 py-4 font-semibold text-ink tabular-nums">
                          {formatKZT(order.total)}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-[12px] font-semibold ${STATUS_STYLE[order.status]}`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {order.status === 'Paid' || order.status === 'Packing' ? (
                            <button
                              type="button"
                              onClick={() => markOrderShipped(order.id)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-4 text-[12px] font-semibold text-alabaster transition-colors hover:bg-accent"
                            >
                              <Truck className="h-3.5 w-3.5" />
                              <span>Mark shipped</span>
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[12px] font-medium text-muted">
                              <Check className="h-3.5 w-3.5 text-[#1D6B3F]" />
                              <span>Отправлен</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Products Inventory Tab */}
          {activeTab === 'products' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PRODUCTS.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-4 rounded-bento border border-hairline bg-white p-4"
                >
                  <div
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl"
                    style={{ backgroundColor: p.backdrop }}
                  >
                    <img src={p.image} alt={p.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="micro-label">{p.category}</span>
                    <div className="truncate font-display text-[16px] font-bold text-ink">
                      {p.name}
                    </div>
                    <div className="mt-1 text-[14px] font-semibold text-ink tabular-nums">
                      {formatKZT(p.price)}
                    </div>
                  </div>
                  <Link
                    href={`/product/${p.slug}`}
                    aria-label={`Открыть ${p.name}`}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-hairline hover:border-ink"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
