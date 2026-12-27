export function NotFound() {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-24 text-center">
      <h1 className="text-xl font-semibold text-ink">Page not found</h1>
      <p className="text-sm text-secondary">The page you requested does not exist.</p>
    </div>
  );
}
