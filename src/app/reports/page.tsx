import type { Metadata } from "next";
import Link from "next/link";
import { Alerts } from "@/components/Alerts";
import { Footer } from "@/components/Footer";
import { ReportCard } from "@/components/ReportCard";
import { SiteHeader } from "@/components/SiteHeader";
import { ReportType } from "@/lib/constants";
import { searchReports } from "@/lib/queries";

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
    success?: string;
    error?: string;
  }>;
}) {
  const params = await searchParams;
  const queryText = params.q ?? "";
  const selectedType: ReportType | "" =
    params.type === "FOUND" || params.type === "LOST" ? params.type : "";
  const reports = await searchReports(queryText, selectedType);

  return (
    <>
      <SiteHeader />
      <main className="page-shell">
        <section className="page-intro">
          <p className="eyebrow">PAPAN KOMUNITAS</p>
          <h1>
            Jelajahi <em>laporan.</em>
          </h1>
          <p>Semoga barang yang kamu cari ada di antara cerita-cerita ini.</p>
        </section>

        <form className="search-panel" action="/reports" method="get">
          <label className="search-field">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              name="q"
              defaultValue={queryText}
              placeholder="Cari nama barang atau lokasi..."
              aria-label="Cari nama barang atau lokasi"
            />
          </label>
          <label className="select-field">
            <span className="sr-only">Jenis laporan</span>
            <select name="type" defaultValue={selectedType}>
              <option value="">Semua laporan</option>
              <option value="LOST">Barang hilang</option>
              <option value="FOUND">Barang ditemukan</option>
            </select>
          </label>
          <button className="button button-primary" type="submit">
            Cari
          </button>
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
