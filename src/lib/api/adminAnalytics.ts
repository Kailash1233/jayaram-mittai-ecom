// =============================================================================
// JAYARAM MITTAI ADMIN DASHBOARD — ANALYTICS
// Mirrors the backend's /admin/analytics routes exactly (see
// jayaram_mittai_backend/src/admin/analytics/*).
// =============================================================================

import { adminFetch } from './adminClient';

export interface SalesAnalytics {
  summary: {
    totalOrders: number;
    totalRevenue: number;
    totalDeliveryFees: number;
  };
  byStatus: Record<string, number>;
  byPayment: Record<string, number>;
  byDate: { date: string; orders: number; revenue: number }[];
  topProducts: { name: string; unitsSold: number; revenue: number }[];
}

export interface StockOutsAnalytics {
  threshold: number;
  summary: { outOfStockCount: number; lowStockCount: number; totalAtRisk: number };
  outOfStock: { productId: string; name: string; categorySlug: string; categoryName: string | null; stock: number | null; stockState: string }[];
  lowStock: { productId: string; name: string; categorySlug: string; categoryName: string | null; stock: number | null; stockState: string }[];
}

export interface ZoneAnalytics {
  totalZones: number;
  zones: {
    zoneName: string;
    orderCount: number;
    totalRevenue: number;
    totalDeliveryFees: number;
    statusBreakdown: Record<string, number>;
  }[];
}

export interface TodayAnalytics {
  totalOrders: number;
  totalRevenue: number;
}

export interface TotalCompletedOrders {
  totalCompletedOrders: number;
}

export interface TodayOrderSummary {
  id: string;
  order_number: string;
  customer: { fullName: string; phone: string };
  amount: number;
  deliveryCharge: number;
  status: string;
  order_date_time: string;
}

export interface OrdersChartPoint {
  date: string;
  orderCount: number;
}

export interface RevenueAnalytics {
  dailyRevenue: number;
  weeklyRevenue: number;
  monthlyRevenue: number;
  dateWiseRevenue: { date: string; revenue: number }[];
}

export async function getTodayAnalytics(): Promise<TodayAnalytics> {
  return adminFetch<TodayAnalytics>('/admin/analytics/today');
}

export async function getTotalCompletedOrders(): Promise<TotalCompletedOrders> {
  return adminFetch<TotalCompletedOrders>('/admin/analytics/total-orders');
}

export async function getTodayOrders(): Promise<TodayOrderSummary[]> {
  return adminFetch<TodayOrderSummary[]>('/admin/analytics/orders/today');
}

export async function getOrdersChart(
  period: 'daily' | 'weekly' | 'monthly' = 'daily',
): Promise<OrdersChartPoint[]> {
  return adminFetch<OrdersChartPoint[]>(
    `/admin/analytics/orders/chart?period=${encodeURIComponent(period)}`,
  );
}

export async function getRevenueAnalytics(
  from?: string,
  to?: string,
): Promise<RevenueAnalytics> {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  const qs = params.toString();
  return adminFetch<RevenueAnalytics>(`/admin/analytics/revenue${qs ? `?${qs}` : ''}`);
}

export async function getSalesAnalytics(from?: string, to?: string): Promise<SalesAnalytics> {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  const qs = params.toString();
  return adminFetch<SalesAnalytics>(`/admin/analytics/sales${qs ? `?${qs}` : ''}`);
}

export async function getStockOutsAnalytics(threshold?: number): Promise<StockOutsAnalytics> {
  const qs = threshold !== undefined ? `?threshold=${threshold}` : '';
  return adminFetch<StockOutsAnalytics>(`/admin/analytics/stock-outs${qs}`);
}

export async function getZoneAnalytics(from?: string, to?: string): Promise<ZoneAnalytics> {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  const qs = params.toString();
  return adminFetch<ZoneAnalytics>(`/admin/analytics/zones${qs ? `?${qs}` : ''}`);
}
