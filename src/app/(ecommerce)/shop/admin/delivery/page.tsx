'use client';

// =============================================================================
// JAYARAM MITTAI ADMIN DASHBOARD — DELIVERY ZONES & OPERATING HOURS
// Wired to the real backend (/admin/delivery/zones, /admin/delivery/hours).
// =============================================================================

import React, { useEffect, useState } from 'react';
import { AlertTriangle, Clock, MapPin, Plus, RefreshCw, Trash2, X } from 'lucide-react';
import {
  createZone,
  deleteZone,
  updateZone,
  listZones,
  listHours,
  createHours,
  updateHours,
  deleteHours,
  DAY_NAMES,
  type DeliveryZone,
  type HoursEntry,
} from '@/lib/api/adminDelivery';
import { ApiError } from '@/lib/api/client';

function ZoneCard({ zone, onChanged, onDeleted }: { zone: DeliveryZone; onChanged: (z: DeliveryZone) => void; onDeleted: (id: number) => void }) {
  const [editing, setEditing] = useState(false);
  const [pincodesText, setPincodesText] = useState(zone.pincodes.join(', '));
  const [deliveryCharge, setDeliveryCharge] = useState(String(zone.delivery_charge ?? ''));
  const [freeDeliveryAbove, setFreeDeliveryAbove] = useState(String(zone.free_delivery ?? ''));
  const [estimatedHours, setEstimatedHours] = useState(String(zone.estimated_hours ?? ''));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const save = async () => {
    setBusy(true);
    setErr(null);
    try {
      const updated = await updateZone(zone.id, {
        pincodes: pincodesText.split(',').map((p) => p.trim()).filter(Boolean),
        deliveryCharge: deliveryCharge === '' ? undefined : Number(deliveryCharge),
        freeDeliveryAbove: freeDeliveryAbove === '' ? undefined : Number(freeDeliveryAbove),
        estimatedHours: estimatedHours === '' ? undefined : Number(estimatedHours),
      });
      onChanged(updated);
      setEditing(false);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Could not save changes.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirm(`Delete the "${zone.location_name}" zone? Its pincodes will stop being deliverable.`)) return;
    setBusy(true);
    try {
      await deleteZone(zone.id);
      onDeleted(zone.id);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Could not delete zone.');
      setBusy(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold text-sm text-gray-900 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-gray-400" /> {zone.location_name}
          </p>
          <p className="text-xs text-gray-400 mt-1">{zone.pincodes.join(', ')}</p>
        </div>
        <div className="text-right text-xs text-gray-500 shrink-0">
          <p>Fee: <strong className="text-gray-800">₹{zone.delivery_charge ?? 'default'}</strong></p>
          <p>Free above: <strong className="text-gray-800">₹{zone.free_delivery ?? 'default'}</strong></p>
          <p>ETA: <strong className="text-gray-800">{zone.estimated_hours ?? 'default'}h</strong></p>
        </div>
      </div>

      {err && <p className="text-xs text-red-600 mt-2">{err}</p>}

      {!editing ? (
        <div className="mt-3 flex items-center gap-4">
          <button onClick={() => setEditing(true)} className="text-xs font-bold text-[#fe0000] hover:underline">
            Edit
          </button>
          <button onClick={remove} disabled={busy} className="flex items-center gap-1 text-xs font-bold text-gray-400 hover:text-red-600">
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
        </div>
      ) : (
        <div className="mt-3 p-3 bg-gray-50 rounded-xl space-y-2 text-xs">
          <label className="block font-bold text-gray-600">Pincodes (comma-separated)
            <input value={pincodesText} onChange={(e) => setPincodesText(e.target.value)} className="mt-1 w-full px-2.5 py-1.5 border border-gray-300 rounded-lg" />
          </label>
          <div className="grid grid-cols-3 gap-2">
            <label className="block font-bold text-gray-600">Fee (₹)
              <input type="number" value={deliveryCharge} onChange={(e) => setDeliveryCharge(e.target.value)} className="mt-1 w-full px-2.5 py-1.5 border border-gray-300 rounded-lg" />
            </label>
            <label className="block font-bold text-gray-600">Free above (₹)
              <input type="number" value={freeDeliveryAbove} onChange={(e) => setFreeDeliveryAbove(e.target.value)} className="mt-1 w-full px-2.5 py-1.5 border border-gray-300 rounded-lg" />
            </label>
            <label className="block font-bold text-gray-600">ETA (hours)
              <input type="number" value={estimatedHours} onChange={(e) => setEstimatedHours(e.target.value)} className="mt-1 w-full px-2.5 py-1.5 border border-gray-300 rounded-lg" />
            </label>
          </div>
          <div className="flex gap-2 pt-1">
            <button disabled={busy} onClick={save} className="px-3 py-1.5 rounded-lg bg-[#fe0000] text-white font-bold">
              {busy ? 'Saving…' : 'Save'}
            </button>
            <button onClick={() => setEditing(false)} className="px-3 py-1.5 rounded-lg text-gray-500 font-bold">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function CreateZoneModal({ onClose, onCreated }: { onClose: () => void; onCreated: (z: DeliveryZone) => void }) {
  const [locationName, setLocationName] = useState('');
  const [pincodesText, setPincodesText] = useState('');
  const [deliveryCharge, setDeliveryCharge] = useState('');
  const [freeDeliveryAbove, setFreeDeliveryAbove] = useState('');
  const [estimatedHours, setEstimatedHours] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const create = async () => {
    setBusy(true);
    setErr(null);
    try {
      const zone = await createZone({
        locationName,
        pincodes: pincodesText.split(',').map((p) => p.trim()).filter(Boolean),
        deliveryCharge: deliveryCharge === '' ? undefined : Number(deliveryCharge),
        freeDeliveryAbove: freeDeliveryAbove === '' ? undefined : Number(freeDeliveryAbove),
        estimatedHours: estimatedHours === '' ? undefined : Number(estimatedHours),
      });
      onCreated(zone);
      onClose();
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Could not create zone.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">Add a delivery zone</h3>
          <button onClick={onClose}><X className="w-4 h-4 text-gray-400" /></button>
        </div>
        {err && <p className="text-xs text-red-600">{err}</p>}
        <label className="block text-xs font-bold text-gray-600">Zone name
          <input value={locationName} onChange={(e) => setLocationName(e.target.value)} placeholder="Chromepet" className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
        </label>
        <label className="block text-xs font-bold text-gray-600">Pincodes (comma-separated)
          <input value={pincodesText} onChange={(e) => setPincodesText(e.target.value)} placeholder="600044, 600043" className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
        </label>
        <div className="grid grid-cols-3 gap-2">
          <label className="block text-xs font-bold text-gray-600">Fee (₹)
            <input type="number" value={deliveryCharge} onChange={(e) => setDeliveryCharge(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </label>
          <label className="block text-xs font-bold text-gray-600">Free above
            <input type="number" value={freeDeliveryAbove} onChange={(e) => setFreeDeliveryAbove(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </label>
          <label className="block text-xs font-bold text-gray-600">ETA (h)
            <input type="number" value={estimatedHours} onChange={(e) => setEstimatedHours(e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          </label>
        </div>
        <button
          disabled={busy || !locationName || !pincodesText}
          onClick={create}
          className="w-full py-2.5 rounded-xl bg-[#fe0000] hover:bg-[#cc0000] text-white font-bold text-sm disabled:opacity-50"
        >
          {busy ? 'Creating…' : 'Create Zone'}
        </button>
      </div>
    </div>
  );
}

function HoursSection() {
  const [hours, setHours] = useState<{ weeklySchedule: HoursEntry[]; overrides: HoursEntry[] } | null>(null);
  const [busyDay, setBusyDay] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = async () => {
    try {
      setHours(await listHours());
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Could not load hours.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (!hours) return <div className="py-10 text-center text-sm text-gray-400">Loading hours…</div>;

  const byDay = new Map(hours.weeklySchedule.map((h) => [h.day_of_week, h]));

  const setDay = async (day: number, openTime: string, closeTime: string, isClosed: boolean) => {
    setBusyDay(day);
    setErr(null);
    try {
      const existing = byDay.get(day);
      const updated = existing
        ? await updateHours(existing.id, { openTime, closeTime, isClosed })
        : await createHours({ dayOfWeek: day, openTime, closeTime, isClosed });
      setHours((prev) =>
        prev
          ? {
              ...prev,
              weeklySchedule: existing
                ? prev.weeklySchedule.map((h) => (h.id === updated.id ? updated : h))
                : [...prev.weeklySchedule, updated],
            }
          : prev,
      );
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Could not save hours.');
    } finally {
      setBusyDay(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4">
      <h2 className="font-bold text-sm text-gray-900 flex items-center gap-1.5 mb-3">
        <Clock className="w-4 h-4 text-gray-400" /> Weekly Operating Hours
      </h2>
      {err && <p className="text-xs text-red-600 mb-2">{err}</p>}
      <div className="space-y-2">
        {DAY_NAMES.map((name, day) => {
          const entry = byDay.get(day);
          const isClosed = entry?.is_closed ?? false;
          return (
            <div key={day} className="flex items-center gap-3 text-xs">
              <span className="w-24 font-bold text-gray-700">{name}</span>
              <input
                type="time"
                defaultValue={entry?.open_time ?? '09:00'}
                disabled={isClosed || busyDay === day}
                onBlur={(e) => setDay(day, e.target.value, entry?.close_time ?? '21:00', isClosed)}
                className="px-2 py-1 border border-gray-200 rounded-lg disabled:opacity-40"
              />
              <span className="text-gray-400">to</span>
              <input
                type="time"
                defaultValue={entry?.close_time ?? '21:00'}
                disabled={isClosed || busyDay === day}
                onBlur={(e) => setDay(day, entry?.open_time ?? '09:00', e.target.value, isClosed)}
                className="px-2 py-1 border border-gray-200 rounded-lg disabled:opacity-40"
              />
              <label className="flex items-center gap-1.5 ml-auto font-bold text-gray-500">
                <input
                  type="checkbox"
                  checked={isClosed}
                  onChange={(e) => setDay(day, entry?.open_time ?? '09:00', entry?.close_time ?? '21:00', e.target.checked)}
                />
                Closed
              </label>
            </div>
          );
        })}
      </div>

      {hours.overrides.length > 0 && (
        <>
          <h3 className="font-bold text-xs text-gray-700 mt-4 mb-2">Date Overrides</h3>
          <div className="space-y-1.5">
            {hours.overrides.map((o) => (
              <div key={o.id} className="flex items-center gap-2 text-xs text-gray-600">
                <span className="font-mono">{o.override_date}</span>
                <span>{o.is_closed ? 'Closed' : `${o.open_time}–${o.close_time}`}</span>
                {o.note && <span className="text-gray-400">({o.note})</span>}
                <button
                  onClick={async () => {
                    await deleteHours(o.id);
                    load();
                  }}
                  className="ml-auto text-gray-400 hover:text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function AdminDeliveryPage() {
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const load = async () => {
    try {
      setError(null);
      setZones(await listZones());
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not load delivery zones.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {creating && (
        <CreateZoneModal onClose={() => setCreating(false)} onCreated={(z) => setZones((prev) => [...prev, z])} />
      )}

      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-extrabold text-gray-900">Delivery Zones &amp; Hours</h1>
        <div className="flex items-center gap-2">
          <button onClick={load} className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-gray-800 px-3 py-1.5 rounded-full border border-gray-200 hover:bg-gray-50">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          <button onClick={() => setCreating(true)} className="flex items-center gap-1.5 text-xs font-bold text-white bg-[#fe0000] hover:bg-[#cc0000] px-3 py-1.5 rounded-full">
            <Plus className="w-3.5 h-3.5" /> Add Zone
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="py-20 text-center text-sm text-gray-400">Loading zones…</div>
      ) : (
        <div className="space-y-2.5">
          {zones.map((zone) => (
            <ZoneCard
              key={zone.id}
              zone={zone}
              onChanged={(z) => setZones((prev) => prev.map((p) => (p.id === z.id ? z : p)))}
              onDeleted={(id) => setZones((prev) => prev.filter((p) => p.id !== id))}
            />
          ))}
          {zones.length === 0 && <p className="text-sm text-gray-400 text-center py-10">No delivery zones yet.</p>}
        </div>
      )}

      <HoursSection />
    </div>
  );
}
