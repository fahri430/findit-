import type { Metadata } from "next";
import Link from "next/link";
import { Alerts } from "@/components/Alerts";
import { Footer } from "@/components/Footer";
import { ReportCard } from "@/components/ReportCard";
import { SiteHeader } from "@/components/SiteHeader";
import { ITEM_CATEGORIES, ItemCategory, ReportType } from "@/lib/constants";
import { getExploreStats, getLocations, searchReports } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Jelajahi laporan — FindIt Campus",
};

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    type?: string;
    category?: string;
    location?: string;
    date?: string;
    sort?: string;
    success?: string;
    error?: string;
  }>;
}) {
  const params = await searchParams;
  const queryText = params.q ?? "";
  const selectedType: ReportType | "" =
    params.type === "FOUND" || params.type === "LOST" ? params.type : "";
  const selectedCategory = ITEM_CATEGORIES.some((item) => item.value === params.category)
    ? (params.category as ItemCategory)
    : "";
  const locationId = /^\d+$/.test(params.location ?? "") ? Number(params.location) : undefined;
  const selectedDate = params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date) ? params.date : "";
  const selectedSort = params.sort === "oldest" ? "oldest" : "latest";
  const hasCriteria = Boolean(queryText.trim() || selectedType || selectedCategory || locationId || selectedDate);
  const [reports, locations, stats] = await Promise.all([
    searchReports(queryText, selectedType, selectedCategory, locationId, selectedDate, selectedSort),
    getLocations(),
    getExploreStats(),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="page-shell reports-page-shell">
        <form className="search-panel" action="/reports" method="get">
          <label className="search-field">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"></circle><path d="m16 16 4 4"></path></svg>
            <input
              type="search"
              name="q"
              defaultValue={queryText}
              placeholder="Cari nama barang atau lokasi..."
              aria-label="Cari nama barang atau lokasi"
            />
          </label>
          <details className="report-sort">
            <summary aria-label="Urutkan laporan" title="Urutkan laporan">
              <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M7 19V5m0 0L3.5 8.5M7 5l3.5 3.5M17 5v14m0 0 3.5-3.5M17 19l-3.5-3.5"></path></svg>
            </summary>
            <div className="report-sort-panel">
              <strong>Urutkan laporan</strong>
              <label><input type="radio" name="sort" value="latest" defaultChecked={selectedSort === "latest"} /> Terbaru</label>
              <label><input type="radio" name="sort" value="oldest" defaultChecked={selectedSort === "oldest"} /> Terlama</label>
              <button className="button button-primary button-small" type="submit">Terapkan</button>
            </div>
          </details>
          <details className="report-filter">
            <summary aria-label="Buka filter laporan" title="Filter laporan">
              <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"><path d="M3 5h18l-7 8v5l-4 2v-7L3 5z"></path></svg>
            </summary>
            <div className="report-filter-panel">
              <label className="field"><span>Laporan</span><select name="type" defaultValue={selectedType}><option value="">Semua laporan</option><option value="LOST">Kehilangan barang</option><option value="FOUND">Menemukan barang</option></select></label>
              <label className="field"><span>Kategori</span><select name="category" defaultValue={selectedCategory}><option value="">Semua kategori</option>{ITEM_CATEGORIES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
              <label className="field"><span>Lokasi</span><select name="location" defaultValue={locationId ?? ""}><option value="">Semua lokasi</option>{locations.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}</select></label>
              <label className="field"><span>Tanggal kejadian</span><input type="date" name="date" defaultValue={selectedDate} /></label>
              <div className="report-filter-actions"><Link className="text-link" href="/reports">Hapus filter</Link><button className="button button-primary button-small" type="submit">Terapkan</button></div>
            </div>
          </details>
        </form>

        <Alerts success={params.success} error={params.error} />

        <section className="stats-strip report-stats" aria-label="Ringkasan laporan">
          <div><strong>{stats.lostCount}</strong><span>laporan kehilangan</span></div>
          <div><strong>{stats.foundCount}</strong><span>barang ditemukan</span></div>
          <div><strong>{stats.claimedCount}</strong><span>barang diklaim</span></div>
        </section>

        <div className="results-heading">
          <span><strong>{reports.length}</strong> {hasCriteria ? "hasil pencarian" : "semua laporan"}</span>
          <Link className="button button-outline" href="/reports/new">
            ＋ Buat laporan
          </Link>
        </div>

        {reports.length > 0 ? (
          <div className="report-grid">
            {reports.map((report) => (
              <ReportCard
                key={report.id}
                report={report}
                showSnippetAndAuthor
                compactStatus
              />
            ))}
          </div>
        ) : hasCriteria ? (
          <div className="empty-state">
            <span className="empty-icon">⌕</span>
            <h3>Belum ada yang cocok</h3>
            <p>Coba kata kunci lain atau bagikan laporan baru.</p>
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon empty-file-icon" aria-hidden="true">
              <svg viewBox="0 0 48 48" width="42" height="42" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 6h14l8 8v20a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4z"></path><path d="M28 6v9h9M17 22h12M17 27h7M8 41 40 7"></path></svg>
            </span>
            <h3>Belum ada laporan</h3>
            <p>Jadi orang pertama yang menambahkan laporan.</p>
          </div>
        )}
      </main>
      <Footer tagline="Informasi terpusat. Pengembalian tetap terverifikasi." />
    </>
  );
}
