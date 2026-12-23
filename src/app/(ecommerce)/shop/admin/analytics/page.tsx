'use client';

// =============================================================================
// JAYARAM MITTAI ADMIN DASHBOARD — ANALYTICS
// Wired to the real backend (/admin/analytics/sales, stock-outs, zones).
// =============================================================================

import React, { useEffect, useState } from 'react';
import { AlertTriangle, Clock3, IndianRupee, MapPin, Package, RefreshCw, ShoppingBag, TrendingUp, X } from 'lucide-react';
import {
  getTodayAnalytics,
  getTodayOrders,
  getSalesAnalytics,
  getStockOutsAnalytics,
  getZoneAnalytics,
  type SalesAnalytics,
  type StockOutsAnalytics,
  type TodayAnalytics,
  type TodayOrderSummary,
  type ZoneAnalytics,
} from '@/lib/api/adminAnalytics';
import { ApiError } from '@/lib/api/client';

function StatCard({
  icon: Icon,
  label,
  value,
  onClick,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  onClick?: () => void;
}) {
  const className = `bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3 ${
    onClick ? 'text-left hover:border-red-200 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-red-200' : ''
  }`;
  const content = (
    <>
      <div className="w-10 h-10 rounded-xl bg-red-50 text-[#fe0000] flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] text-gray-400 font-semibold uppercase tracking-wide">{label}</p>
        <p className="text-lg font-extrabold text-gray-900 truncate">{value}</p>
      </div>
    </>
  );
  return onClick ? (
    <button type="button" onClick={onClick} className={className}>{content}</button>
  ) : (
    <div className={className}>{content}</div>
  );
}

function TodayOrdersModal({
  orders,
  onClose,
}: {
  orders: TodayOrderSummary[];
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="today-orders-title"
        className="w-full max-w-2xl max-h-[85vh] overflow-hidden rounded-2xl bg-gray-50 shadow-xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">
          <div>
            <h2 id="today-orders-title" className="font-bold text-gray-900">Today&apos;s Orders</h2>
            <p className="text-xs text-gray-500">{orders.length} orders</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close today&apos;s orders" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
            <X className="w-4 h-4" />
          </button>
        </header>
        <div className="max-h-[calc(85vh-76px)] space-y-3 overflow-y-auto p-4">
          {orders.length === 0 ? (
            <p className="py-12 text-center text-sm text-gray-500">No orders have been placed today.</p>
          ) : (
            orders.map((order) => (
              <article key={order.id} className="rounded-xl border border-gray-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-sm text-gray-900">{order.order_number}</p>
                    <p className="mt-1 text-xs text-gray-700">{order.customer.fullName || 'Customer'}</p>
                    <p className="text-xs text-gray-500">{order.customer.phone}</p>
                  </div>
                  <span className="rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-bold capitalize text-[#fe0000]">
                    {order.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-xs">
                  <span className="flex items-center gap-1 text-gray-500">
                    <Clock3 className="h-3.5 w-3.5" />
                    {new Date(order.order_date_time).toLocaleString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  <span className="text-gray-600">
                    Delivery fee: <strong className="text-gray-900">₹{order.deliveryCharge.toLocaleString('en-IN')}</strong>
                  </span>
                  <span className="font-extrabold text-gray-900">₹{order.amount.toLocaleString('en-IN')}</span>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [sales, setSales] = useState<SalesAnalytics | null>(null);
  const [todayAnalytics, setTodayAnalytics] = useState<TodayAnalytics | null>(null);
  const [todayOrders, setTodayOrders] = useState<TodayOrderSummary[]>([]);
  const [stockOuts, setStockOuts] = useState<StockOutsAnalytics | null>(null);
  const [zones, setZones] = useState<ZoneAnalytics | null>(null);
  const [showTodayOrders, setShowTodayOrders] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    try {
      setError(null);
      const [s, todaySummary, today, so, z] = await Promise.all([
        getSalesAnalytics(),
        getTodayAnalytics(),
        getTodayOrders(),
        getStockOutsAnalytics(),
        getZoneAnalytics(),
      ]);
      setSales(s);
      setTodayAnalytics(todaySummary);
      setTodayOrders(today);
      setStockOuts(so);
      setZones(z);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not load analytics.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const maxDailyRevenue = Math.max(1, ...(sales?.byDate.map((d) => d.revenue) ?? [1]));

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {showTodayOrders && (
        <TodayOrdersModal orders={todayOrders} onClose={() => setShowTodayOrders(false)} />
      )}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-extrabold text-gray-900">Analytics</h1>
        <button onClick={load} className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-800 px-3 py-1.5 rounded-full border border-gray-200 hover:bg-gray-50">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="py-20 text-center text-sm text-gray-400">Loading analytics…</div>
      ) : (
        <>
          {sales && (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              <StatCard icon={ShoppingBag} label="Today Orders" value={String(todayOrders.length)} onClick={() => setShowTodayOrders(true)} />
              <StatCard icon={IndianRupee} label="Today Revenue" value={`₹${(todayAnalytics?.totalRevenue ?? 0).toLocaleString('en-IN')}`} />
              <StatCard icon={TrendingUp} label="Delivery Fees Tracked" value={`₹${sales.summary.totalDeliveryFees.toLocaleString('en-IN')}`} />
            </div>
          )}

          {sales && sales.byDate.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-4">
              <h2 className="font-bold text-sm text-gray-900 mb-4">Revenue Over Time</h2>
              <div className="flex items-end gap-1 h-32">
                {sales.byDate.map((d) => (
                  <div key={d.date} className="flex-1 flex flex-col items-center justify-end gap-1 group relative">
                    <div
                      className="w-full bg-[#fe0000]/80 hover:bg-[#fe0000] rounded-t transition-colors"
                      style={{ height: `${Math.max(4, (d.revenue / maxDailyRevenue) * 100)}%` }}
                      title={`${d.date}: ₹${d.revenue.toFixed(0)} (${d.orders} orders)`}
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-[10px] text-gray-400 mt-2">
                <span>{sales.byDate[0]?.date}</span>
                <span>{sales.byDate[sales.byDate.length - 1]?.date}</span>
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {sales && sales.topProducts.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-4">
                <h2 className="font-bold text-sm text-gray-900 mb-3">Top Products</h2>
                <div className="space-y-2">
                  {sales.topProducts.map((p, i) => (
                    <div key={p.name} className="flex items-center justify-between text-xs">
                      <span className="text-gray-700 truncate">{i + 1}. {p.name}</span>
                      <span className="font-bold text-gray-900 shrink-0 ml-2">{p.unitsSold} sold · ₹{p.revenue.toFixed(0)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {sales && (
              <div className="bg-white rounded-2xl border border-gray-200 p-4">
                <h2 className="font-bold text-sm text-gray-900 mb-3">Orders by Status</h2>
                <div className="space-y-2">
                  {Object.entries(sales.byStatus).map(([status, count]) => (
                    <div key={status} className="flex items-center justify-between text-xs">
                      <span className="text-gray-700 capitalize">{status.replace(/_/g, ' ')}</span>
                      <span className="font-bold text-gray-900">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {zones && zones.zones.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-4">
              <h2 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-gray-400" /> Orders by Delivery Zone
              </h2>
              <div className="space-y-2">
                {zones.zones.map((z) => (
                  <div key={z.zoneName} className="flex items-center justify-between text-xs">
                    <span className="text-gray-700">{z.zoneName}</span>
                    <span className="font-bold text-gray-900">{z.orderCount} orders · ₹{z.totalRevenue.toLocaleString('en-IN')} revenue · ₹{z.totalDeliveryFees.toLocaleString('en-IN')} delivery fees</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {stockOuts && (
            <div className="bg-white rounded-2xl border border-gray-200 p-4">
              <h2 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-1.5">
                <Package className="w-4 h-4 text-gray-400" /> Stock Risk
              </h2>
              <div className="grid grid-cols-3 gap-3 mb-3">
                <StatCard icon={AlertTriangle} label="Out of Stock" value={String(stockOuts.summary.outOfStockCount)} />
                <StatCard icon={Package} label="Low Stock" value={String(stockOuts.summary.lowStockCount)} />
                <StatCard icon={Package} label="Total At Risk" value={String(stockOuts.summary.totalAtRisk)} />
              </div>
              {stockOuts.outOfStock.length > 0 && (
                <div className="space-y-1.5">
                  {stockOuts.outOfStock.slice(0, 10).map((p) => (
                    <div key={p.productId} className="flex items-center justify-between text-xs">
                      <span className="text-gray-700">{p.name}</span>
                      <span className="text-gray-400">{p.stockState.replace(/_/g, ' ')}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
