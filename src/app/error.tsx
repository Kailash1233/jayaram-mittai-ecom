'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // No error-tracking service (Sentry etc.) is wired up yet — this is the
    // floor of "don't fail silently" until one is. See the security/launch
    // checklist for adding a real one before go-live.
    console.error('Unhandled page error:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-4 bg-[#f8f6f0] dark:bg-[#121214]">
      <h1 className="font-bold text-2xl text-gray-900 dark:text-white">Something went wrong</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
        That's on us, not you. Please try again — if it keeps happening, contact us and we'll sort it out.
      </p>
      <div className="flex items-center gap-3 mt-2">
        <button
          onClick={reset}
          className="px-6 py-3 rounded-full bg-[#fe0000] hover:bg-[#cc0000] text-white font-bold text-sm shadow-md transition-colors"
        >
          Try Again
        </button>
        <a
          href="/shop"
          className="px-6 py-3 rounded-full border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-bold text-sm hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          Back to Menu
        </a>
      </div>
    </div>
  );
}
