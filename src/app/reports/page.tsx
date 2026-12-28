import type { Metadata } from "next";
import Link from "next/link";
import { Alerts } from "@/components/Alerts";
import { Footer } from "@/components/Footer";
import { ReportCard } from "@/components/ReportCard";
import { SiteHeader } from "@/components/SiteHeader";
import { ITEM_CATEGORIES, ItemCategory, ReportType } from "@/lib/constants";
import { getLocations, searchReports } from "@/lib/queries";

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
  const [reports, locations] = await Promise.all([
    searchReports(queryText, selectedType, selectedCategory, locationId, selectedDate),
    getLocations(),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="page-shell">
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
          <details className="report-filter">
            <summary aria-label="Buka filter laporan" title="Filter laporan">
              <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 7h16M7 12h10m-7 5h4"></path><circle cx="8" cy="7" r="2" fill="white"></circle><circle cx="15" cy="12" r="2" fill="white"></circle><circle cx="12" cy="17" r="2" fill="white"></circle></svg>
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

        <div className="results-heading">
          <span>
            <strong>{reports.length}</strong> laporan ditemukan
          </span>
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
        ) : (
          <div className="empty-state">
            <span className="empty-icon">⌕</span>
            <h3>Belum ada yang cocok</h3>
            <p>Coba kata kunci lain atau bagikan laporan baru.</p>
            <Link className="button button-primary" href="/reports/new">
              Buat laporan
            </Link>
          </div>
        )}
      </main>
      <Footer tagline="Informasi terpusat. Pengembalian tetap terverifikasi." />
    </>
  );
}
