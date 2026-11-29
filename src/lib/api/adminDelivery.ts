// =============================================================================
// JAYARAM MITTAI ADMIN DASHBOARD — DELIVERY ZONES & HOURS
// Mirrors the backend's /admin/delivery routes exactly (see
// jayaram_mittai_backend/src/admin/delivery/*).
// =============================================================================

import { adminFetch } from './adminClient';

export interface DeliveryZone {
  id: number;
  location_name: string;
  pincodes: string[];
  delivery_charge: number | null;
  free_delivery: number | null;
  estimated_hours: number | null;
}

export interface CreateZoneInput {
  locationName: string;
  pincodes: string[];
  deliveryCharge?: number;
  freeDeliveryAbove?: number;
  estimatedHours?: number;
}

export type UpdateZoneInput = Partial<CreateZoneInput>;

export interface HoursEntry {
  id: number;
  day_of_week: number | null;
  override_date: string | null;
  open_time: string | null;
  close_time: string | null;
  is_closed: boolean;
  note: string | null;
}

export interface HoursResponse {
  weeklySchedule: HoursEntry[];
  overrides: HoursEntry[];
}

export interface CreateHoursInput {
  dayOfWeek?: number;
  overrideDate?: string;
  openTime?: string;
  closeTime?: string;
  isClosed?: boolean;
  note?: string;
}

export interface UpdateHoursInput {
  openTime?: string;
  closeTime?: string;
  isClosed?: boolean;
  note?: string;
}

export async function listZones(): Promise<DeliveryZone[]> {
  return adminFetch<DeliveryZone[]>('/admin/delivery/zones');
}

export async function createZone(input: CreateZoneInput): Promise<DeliveryZone> {
  return adminFetch<DeliveryZone>('/admin/delivery/zones', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateZone(id: number, input: UpdateZoneInput): Promise<DeliveryZone> {
  return adminFetch<DeliveryZone>(`/admin/delivery/zones/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function deleteZone(id: number): Promise<{ deleted: true; id: number }> {
  return adminFetch(`/admin/delivery/zones/${id}`, { method: 'DELETE' });
}

export async function listHours(): Promise<HoursResponse> {
  return adminFetch<HoursResponse>('/admin/delivery/hours');
}

export async function createHours(input: CreateHoursInput): Promise<HoursEntry> {
  return adminFetch<HoursEntry>('/admin/delivery/hours', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateHours(id: number, input: UpdateHoursInput): Promise<HoursEntry> {
  return adminFetch<HoursEntry>(`/admin/delivery/hours/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export async function deleteHours(id: number): Promise<{ deleted: true; id: number }> {
  return adminFetch(`/admin/delivery/hours/${id}`, { method: 'DELETE' });
}

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
