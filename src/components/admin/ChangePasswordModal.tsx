'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { changeAdminPassword } from '@/lib/api/adminClient';
import { ApiError } from '@/lib/api/client';

interface ChangePasswordModalProps {
  open: boolean;
  onClose: () => void;
  /** Called after a successful change — the server also revokes the old
   * session's refresh token, so the caller should send the admin back to
   * the login screen. */
  onChanged: () => void;
}

export function ChangePasswordModal({ open, onClose, onChanged }: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const reset = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setBusy(true);
    try {
      await changeAdminPassword(currentPassword, newPassword);
      reset();
      onChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to change password. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg text-gray-900">Change Password</h2>
          <button onClick={handleClose} className="p-1 text-gray-400 hover:text-gray-600" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fe0000]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fe0000]"
            />
            <p className="text-[11px] text-gray-400 mt-1">
              At least 8 characters, with uppercase, lowercase, a number, and a special character.
            </p>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1">Confirm New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#fe0000]"
            />
          </div>

          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 rounded-lg bg-[#fe0000] hover:bg-[#cc0000] text-white font-bold text-sm disabled:opacity-50 transition-colors"
          >
            {busy ? 'Changing…' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
