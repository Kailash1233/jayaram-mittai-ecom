'use client';

import { useEffect } from 'react';

// Catches errors thrown by the root layout itself (error.tsx can't — it
// renders inside the layout, so a layout-level crash would skip right past
// it). Must render its own <html>/<body> since it replaces the root layout.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled root layout error:', error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-4 bg-[#f8f6f0]">
        <h1 className="font-bold text-2xl text-gray-900">Something went wrong</h1>
        <p className="text-sm text-gray-500 max-w-sm">
          Please try again — if it keeps happening, contact us and we'll sort it out.
        </p>
        <button
          onClick={reset}
          className="px-6 py-3 rounded-full bg-[#fe0000] hover:bg-[#cc0000] text-white font-bold text-sm shadow-md transition-colors"
        >
          Try Again
        </button>
      </body>
    </html>
  );
}
