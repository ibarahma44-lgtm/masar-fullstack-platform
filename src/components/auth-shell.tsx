export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="container-page flex justify-center py-14">
      <div className="w-full max-w-lg">
        <h1 className="text-center font-display text-4xl font-bold">{title}</h1>
        <p className="mt-2 text-center text-stone-600">{subtitle}</p>
        <div className="card mt-8 p-6 sm:p-8">{children}</div>
      </div>
    </div>
  );
}
