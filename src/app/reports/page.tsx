import type { Metadata } from "next";
import Link from "next/link";
import { Alerts } from "@/components/Alerts";
import { Footer } from "@/components/Footer";
import { ReportCard } from "@/components/ReportCard";
import { ReportSearchToolbar } from "@/components/ReportSearchToolbar";
import { SiteHeader } from "@/components/SiteHeader";
import { getCurrentUser } from "@/lib/auth";
import { ITEM_CATEGORIES, ItemCategory, ReportType } from "@/lib/constants";
import { getExploreStats, getLatestReports, getLocations, getSavedReportIds, searchReports } from "@/lib/queries";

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
    page?: string;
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
  const selectedSort = params.sort === "oldest" || params.sort === "latest" ? params.sort : "";
  const pageNumber = /^\d+$/.test(params.page ?? "") ? Math.max(1, Number(params.page)) : 1;
  const pageOffset = (pageNumber - 1) * 10;
  const hasCriteria = Boolean(queryText.trim() || selectedType || selectedCategory || locationId || selectedDate);
  const reportRowsPromise = !hasCriteria && pageOffset === 0 && (selectedSort === "" || selectedSort === "latest")
    ? getLatestReports()
    : searchReports(queryText, selectedType, selectedCategory, locationId, selectedDate, selectedSort, 11, pageOffset);
  const [reportRows, locations, stats, user] = await Promise.all([
    reportRowsPromise,
    getLocations(),
    getExploreStats(),
    getCurrentUser(),
  ]);
  const hasMoreReports = reportRows.length > 10;
  const reports = reportRows.slice(0, 10);
  const savedReportIds = user
    ? await getSavedReportIds(user.id, reports.map((report) => report.id))
    : new Set<number>();
  const reportSlides = Array.from({ length: Math.ceil(reports.length / 2) }, (_, index) =>
    reports.slice(index * 2, index * 2 + 2)
  );
  const pageParams = new URLSearchParams();
  if (queryText) pageParams.set("q", queryText);
  if (selectedType) pageParams.set("type", selectedType);
  if (selectedCategory) pageParams.set("category", selectedCategory);
  if (locationId) pageParams.set("location", String(locationId));
  if (selectedDate) pageParams.set("date", selectedDate);
  if (selectedSort) pageParams.set("sort", selectedSort);
  const paginationHref = (page: number) => {
    const nextParams = new URLSearchParams(pageParams);
    nextParams.set("page", String(page));
    return `/reports?${nextParams.toString()}`;
  };

  return (
    <>
      <SiteHeader searchControls={
        <ReportSearchToolbar
          queryText={queryText}
          selectedType={selectedType}
          selectedCategory={selectedCategory}
          locationId={locationId}
          selectedDate={selectedDate}
          selectedSort={selectedSort}
          locations={locations}
        />
      } />
      <main className="page-shell reports-page-shell home-page-surface">
        <Alerts success={params.success} error={params.error} />

        <section className="stats-strip report-stats" aria-label="Ringkasan laporan">
          <div><strong>{stats.lostCount}</strong><span>laporan kehilangan</span></div>
          <div><strong>{stats.foundCount}</strong><span>barang ditemukan</span></div>
          <div><strong>{stats.returnedCount}</strong><span>barang dikembalikan</span></div>
        </section>

        <div className="results-heading">
          <span><strong>{reports.length}</strong> {hasCriteria ? "hasil pencarian" : "semua laporan"}</span>
          <div className="report-page-links">
            {pageNumber > 1 ? <Link className="text-link" href={paginationHref(pageNumber - 1)}>← Sebelumnya</Link> : null}
            <Link className="button button-primary button-small" href="/reports/new">＋ Buat laporan</Link>
          </div>
        </div>

        {reports.length > 0 ? (
          <>
            <div className="home-report-carousel report-page-carousel" aria-label="Laporan, geser ke kiri untuk melihat berikutnya" tabIndex={0}>
              {reportSlides.map((slide, index) => (
                <div className="home-report-slide" key={`slide-${index}`}>
                  {slide.map((report) => <ReportCard key={report.id} report={report} layout="home" isSaved={savedReportIds.has(report.id)} />)}
                </div>
              ))}
            </div>
            {hasMoreReports ? (
              <div className="report-more-row">
                <Link className="text-link home-more-link" href={paginationHref(pageNumber + 1)}>
                  <span>Lihat lainnya</span><small>geser kiri</small><span aria-hidden="true">←</span>
                </Link>
              </div>
            ) : null}
          </>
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
