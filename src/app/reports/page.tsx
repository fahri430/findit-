import type { Metadata } from "next";
import Link from "next/link";
import { Alerts } from "@/components/Alerts";
import { Footer } from "@/components/Footer";
import { ReportCard } from "@/components/ReportCard";
import { ReportSearchToolbar } from "@/components/ReportSearchToolbar";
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
        <ReportSearchToolbar
          queryText={queryText}
          selectedType={selectedType}
          selectedCategory={selectedCategory}
          locationId={locationId}
          selectedDate={selectedDate}
          selectedSort={selectedSort}
          locations={locations}
        />

        <Alerts success={params.success} error={params.error} />

        <section className="stats-strip report-stats" aria-label="Ringkasan laporan">
          <div><strong>{stats.lostCount}</strong><span>laporan kehilangan</span></div>
          <div><strong>{stats.foundCount}</strong><span>barang ditemukan</span></div>
          <div><strong>{stats.returnedCount}</strong><span>barang dikembalikan</span></div>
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
