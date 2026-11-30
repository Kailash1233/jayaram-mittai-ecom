import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-4 bg-[#f8f6f0] dark:bg-[#121214]">
      <span className="font-serif font-extrabold text-6xl text-[#fe0000]">404</span>
      <h1 className="font-bold text-2xl text-gray-900 dark:text-white">Page not found</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
        The page you're looking for doesn't exist, or may have moved.
      </p>
      <Link
        href="/shop"
        className="mt-2 px-6 py-3 rounded-full bg-[#fe0000] hover:bg-[#cc0000] text-white font-bold text-sm shadow-md transition-colors"
      >
        Back to Menu
      </Link>
    </div>
  );
}
