// =============================================================================
// JAYARAM MITTAI ADMIN DASHBOARD — SESSION STORAGE
// Separate from the customer session (tokenStore.ts): different storage key,
// different backend auth system (/admin/auth/* email+password, not phone OTP).
// =============================================================================

import { useEffect, useState } from 'react';

export interface AdminUser {
  id: string;
  email: string;
  role: string;
}

export interface AdminSession {
  accessToken: string;
  refreshToken: string;
  user: AdminUser;
}

const STORAGE_KEY = 'jm_admin_session_v1';

type Listener = (session: AdminSession | null) => void;
const listeners = new Set<Listener>();

function readRaw(): AdminSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AdminSession) : null;
  } catch {
    return null;
  }
}

let cached: AdminSession | null = readRaw();

export function getAdminSession(): AdminSession | null {
  return cached;
}

export function setAdminSession(session: AdminSession | null) {
  cached = session;
  if (typeof window !== 'undefined') {
    try {
      if (session) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // storage unavailable — session still works for this tab via `cached`
    }
  }
  listeners.forEach((listener) => listener(cached));
}

export function subscribeAdmin(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * `cached` is read from localStorage at module-init time, which differs
 * between the server (no `window`, always null) and the browser (the real
 * stored session). Starting this hook's state from `cached` directly would
 * make the client's first hydration pass render different content than the
 * server did — a hydration mismatch. Instead this always starts at `null`
 * (matching SSR) and only syncs the real value in an effect, i.e. strictly
 * after hydration. `isReady` tells the caller when that sync has happened,
 * so it can tell "definitely logged out" apart from "haven't checked yet"
 * (without it, a logged-in admin would flash a redirect to the login page
 * on every load, since `session` is briefly `null` either way).
 */
export function useAdminSession(): { session: AdminSession | null; isReady: boolean } {
  const [session, setSessionState] = useState<AdminSession | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setSessionState(cached);
    setIsReady(true);
    return subscribeAdmin(setSessionState);
  }, []);

  return { session, isReady };
}
