import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 font-display text-4xl font-bold">This path doesn&apos;t lead anywhere</h1>
      <p className="mt-3 text-stone-600">The page may have been moved, or the profile is no longer public.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn-primary">Go home</Link>
        <Link href="/opportunities" className="btn-ghost">Browse opportunities</Link>
      </div>
    </div>
  );
}
