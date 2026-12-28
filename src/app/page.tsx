import Link from "next/link";
import { Footer } from "@/components/Footer";
import { ReportCard } from "@/components/ReportCard";
import { SiteHeader } from "@/components/SiteHeader";
import { getHomeStats } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { reportCount, foundCount, latestReports } = await getHomeStats();

  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="status-dot" /> Komunitas kampus, saling bantu
            </p>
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
            <div className="hero-proof">
              <span className="proof-avatar">F</span>
              <span>Setiap barang punya cerita. Bantu temukan pemiliknya.</span>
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
            <strong>{reportCount}</strong>
            <span>laporan komunitas</span>
          </div>
          <div>
            <strong>{foundCount}</strong>
            <span>barang ditemukan</span>
          </div>
          <div>
            <strong>1</strong>
            <span>kampus yang saling peduli</span>
          </div>
        </section>

        <section className="section-block recent-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">DARI KOMUNITAS</p>
              <h2>Barangkali ini yang kamu cari.</h2>
            </div>
            <Link className="text-link" href="/reports">
              Lihat semua <span aria-hidden="true">→</span>
            </Link>
          </div>
          {latestReports.length > 0 ? (
            <div className="report-grid">
              {latestReports.map((report) => (
                <ReportCard key={report.id} report={report} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">✳</span>
              <h3>Belum ada laporan</h3>
              <p>Jadi yang pertama membantu komunitas menemukan barang.</p>
              <Link className="button button-primary" href="/reports/new">
                Buat laporan
              </Link>
            </div>
          )}
        </section>

        <section className="help-banner">
          <div>
            <p className="eyebrow">BERSAMA LEBIH MUDAH</p>
            <h2>Menemukan kembali dimulai dari satu laporan.</h2>
          </div>
          <Link className="button button-light" href="/reports/new">
            Bagikan laporan <span aria-hidden="true">↗</span>
          </Link>
        </section>
      </main>
      <Footer
        tagline="Komunitas kampus, saling bantu."
        copyright="© 2026 FindIt"
      />
    </>
  );
}
