import Link from 'next/link';
export default function NotFound() {
  return (
    <main className="grid min-h-[60dvh] place-items-center text-center">
      <div><p className="font-display text-7xl">404</p><p className="mb-5 text-soft">That page or ticket doesn't exist, or you don't have access to it.</p><Link href="/" className="btn">Go home</Link></div>
    </main>
  );
}
