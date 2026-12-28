import Link from "next/link";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";

export default function NotFoundPage() {
  return (
    <>
      <SiteHeader />
      <main className="page-shell">
        <div className="empty-state">
          <span className="empty-icon">⌕</span>
          <h3>Halaman tidak ditemukan</h3>
          <p>Laporan atau halaman yang kamu cari tidak tersedia.</p>
          <Link className="button button-primary" href="/">
            Kembali ke beranda
          </Link>
        </div>
      </main>
      <Footer tagline="Komunitas kampus, saling bantu." />
    </>
  );
}
