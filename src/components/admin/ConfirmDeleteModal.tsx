'use client';

import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDeleteModalProps {
  title: string;
  description: string;
  confirmLabel?: string;
  busy?: boolean;
  error?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

/** A real confirmation dialog — not window.confirm() — for an irreversible action. */
export function ConfirmDeleteModal({
  title,
  description,
  confirmLabel = 'Delete',
  busy = false,
  error = null,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl p-5 space-y-4 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-red-50 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4.5 h-4.5 text-[#fe0000]" />
            </div>
            <h3 className="font-bold text-sm text-gray-900">{title}</h3>
          </div>
          <button onClick={onCancel} aria-label="Cancel" className="text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-gray-600 leading-relaxed">{description}</p>

        {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={onCancel}
            disabled={busy}
            className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-bold text-sm hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={busy}
            className="flex-1 py-2.5 rounded-xl bg-[#fe0000] hover:bg-[#cc0000] text-white font-bold text-sm disabled:opacity-50"
          >
            {busy ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Hook-free helper state so pages don't repeat the same open/busy/error bookkeeping. */
export function useConfirmDelete<T>(onDelete: (item: T) => Promise<void>) {
  const [target, setTarget] = useState<T | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const request = (item: T) => {
    setTarget(item);
    setError(null);
  };
  const cancel = () => {
    if (busy) return;
    setTarget(null);
    setError(null);
  };
  const confirm = async () => {
    if (!target) return;
    setBusy(true);
    setError(null);
    try {
      await onDelete(target);
      setTarget(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not delete. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return { target, busy, error, request, cancel, confirm };
}
