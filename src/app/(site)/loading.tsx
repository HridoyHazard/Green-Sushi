export default function SiteLoading() {
  return (
    <div className="container-page py-16" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading page</span>
      <div className="h-3 w-24 animate-pulse rounded-full bg-sumi/10" />
      <div className="mt-5 h-14 w-full max-w-xl animate-pulse rounded-2xl bg-sumi/10" />
      <div className="mt-3 h-14 w-full max-w-md animate-pulse rounded-2xl bg-sumi/10" />
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="aspect-[4/3] animate-pulse rounded-3xl bg-sumi/10"
          />
        ))}
      </div>
    </div>
  );
}
