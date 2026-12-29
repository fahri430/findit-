import Link from "next/link";
import { Footer } from "@/components/Footer";
import { ReportCard } from "@/components/ReportCard";
import { ReportSearchToolbar } from "@/components/ReportSearchToolbar";
import { SiteHeader } from "@/components/SiteHeader";
import { getCurrentUser } from "@/lib/auth";
import { getHomeStats, getLocations } from "@/lib/queries";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  if (await getCurrentUser()) redirect("/reports");

  const [{ lostCount, foundCount, returnedCount, latestReports }, locations] = await Promise.all([
    getHomeStats(),
    getLocations(),
  ]);
  const reportSlides = Array.from({ length: Math.ceil(latestReports.length / 2) }, (_, index) =>
    latestReports.slice(index * 2, index * 2 + 2)
  );

  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="hero-copy">
            <h1>
              Barangmu punya
              <br />
              <em>jalan untuk pulang.</em>
            </h1>
            <p className="hero-description">
              Tempat sederhana untuk menemukan barang yang hilang dan
              mengembalikan barang yang tertinggal di kampus.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/reports">
                Temukan barang <span aria-hidden="true">↗</span>
              </Link>
              <Link className="text-link" href="/reports/new">
                Buat laporan <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="visual-sun" />
            <div className="visual-orbit" />
            <div className="visual-card">
              <div className="visual-card-top">
                <span className="visual-icon">✳</span>
                <span className="visual-found">DITEMUKAN</span>
              </div>
              <div className="visual-wallet">
                <span />
                <i />
              </div>
              <div className="visual-line long" />
              <div className="visual-line short" />
              <div className="visual-meta">
                <span>Dompet kulit</span>
                <span>📍 Perpustakaan</span>
              </div>
            </div>
            <span className="floating-note note-top">Milik siapa, ya?</span>
            <span className="floating-note note-bottom">
              Akhirnya ketemu ✨
            </span>
          </div>
        </section>

        <section className="stats-strip" aria-label="Statistik FindIt">
          <div>
            <strong>{lostCount}</strong>
            <span>laporan kehilangan</span>
          </div>
          <div>
            <strong>{foundCount}</strong>
            <span>barang ditemukan</span>
          </div>
          <div>
            <strong>{returnedCount}</strong>
            <span>barang dikembalikan</span>
          </div>
        </section>

        <section className="home-search-section" aria-label="Cari dan filter laporan">
          <ReportSearchToolbar locations={locations} />
        </section>

        <section className="section-block recent-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">DARI KOMUNITAS</p>
              <h2>Laporan terbaru.</h2>
            </div>
            <Link className="text-link home-more-link" href="/reports" aria-label="Lihat laporan lainnya">
              <span>Lihat lainnya</span><small>geser kiri</small><span aria-hidden="true">←</span>
            </Link>
          </div>
          {latestReports.length > 0 ? (
            <div className="home-report-carousel" aria-label="Laporan terbaru, geser ke kiri untuk melihat berikutnya" tabIndex={0}>
              {reportSlides.map((slide, index) => (
                <div className="home-report-slide" key={`slide-${index}`}>
                  {slide.map((report) => (
                    <ReportCard key={report.id} report={report} layout="home" />
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon empty-file-icon" aria-hidden="true">
                <svg viewBox="0 0 48 48" width="42" height="42" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 6h14l8 8v20a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4z" /><path d="M28 6v9h9M17 22h12M17 27h7M8 41 40 7" /></svg>
              </span>
              <h3>Belum ada laporan</h3>
              <p>Jadi orang pertama yang menambahkan laporan.</p>
              <Link className="button button-primary" href="/reports/new">
                Buat laporan
              </Link>
            </div>
          )}
        </section>

      </main>
      <Footer
        tagline="Komunitas kampus, saling bantu."
        copyright="© 2026 FindIt"
      />
    </>
  );
}
