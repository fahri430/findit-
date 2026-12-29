export function PageLoading() {
  return (
    <main className="page-shell route-loading" aria-busy="true" aria-label="Memuat halaman">
      <span className="loading-skeleton loading-title" />
      <span className="loading-skeleton loading-toolbar" />
      <span className="loading-skeleton loading-summary" />
      <div className="loading-card-grid">
        {Array.from({ length: 4 }, (_, index) => (
          <article className="loading-card" key={index}>
            <span className="loading-skeleton loading-image" />
            <span className="loading-skeleton loading-card-line" />
            <span className="loading-skeleton loading-card-line loading-card-line-short" />
          </article>
        ))}
      </div>
    </main>
  );
}
