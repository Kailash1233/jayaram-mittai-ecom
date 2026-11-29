'use client';

// =============================================================================
// JAYARAM MITTAI ADMIN DASHBOARD — ANALYTICS
// Wired to the real backend (/admin/analytics/sales, stock-outs, zones).
// =============================================================================

import React, { useEffect, useState } from 'react';
import { AlertTriangle, IndianRupee, MapPin, Package, RefreshCw, ShoppingBag, TrendingUp } from 'lucide-react';
import {
  getSalesAnalytics,
  getStockOutsAnalytics,
  getZoneAnalytics,
  type SalesAnalytics,
  type StockOutsAnalytics,
  type ZoneAnalytics,
} from '@/lib/api/adminAnalytics';
import { ApiError } from '@/lib/api/client';

function StatCard({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-red-50 text-[#fe0000] flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] text-gray-400 font-semibold uppercase tracking-wide">{label}</p>
        <p className="text-lg font-extrabold text-gray-900 truncate">{value}</p>
      </div>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [sales, setSales] = useState<SalesAnalytics | null>(null);
  const [stockOuts, setStockOuts] = useState<StockOutsAnalytics | null>(null);
  const [zones, setZones] = useState<ZoneAnalytics | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    try {
      setError(null);
      const [s, so, z] = await Promise.all([
        getSalesAnalytics(),
        getStockOutsAnalytics(),
        getZoneAnalytics(),
      ]);
      setSales(s);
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
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <StatCard icon={ShoppingBag} label="Total Orders" value={String(sales.summary.totalOrders)} />
              <StatCard icon={IndianRupee} label="Total Revenue" value={`₹${sales.summary.totalRevenue.toLocaleString('en-IN')}`} />
              <StatCard icon={TrendingUp} label="Avg Order Value" value={`₹${sales.summary.avgOrderValue.toFixed(0)}`} />
              <StatCard icon={IndianRupee} label="Delivery Fees Collected" value={`₹${sales.summary.totalDeliveryFees.toLocaleString('en-IN')}`} />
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
                    <span className="font-bold text-gray-900">{z.orderCount} orders · ₹{z.totalRevenue.toLocaleString('en-IN')}</span>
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
