export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <svg viewBox="0 0 48 48" className="h-12 w-12 text-ink-200" aria-hidden="true">
        <path d="M6 34c8 0 8-14 18-14s10 14 18 14" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      {children && <div className="mt-2 max-w-md text-sm text-stone-600">{children}</div>}
    </div>
  );
}
