export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex min-h-dvh items-center justify-center bg-base"
    >
      <span className="size-6 animate-spin rounded-full border-2 border-surface-border border-t-brand" />
    </div>
  );
}
