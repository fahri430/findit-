import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { ReportForm } from "@/components/ReportForm";
import { SiteHeader } from "@/components/SiteHeader";
import { requireUser } from "@/lib/auth";
import { formatDateTimeInput } from "@/lib/constants";
import { getLocations } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buat laporan — FindIt Campus",
};

export default async function NewReportPage() {
  await requireUser();
  const locations = await getLocations();
  const nowInput = formatDateTimeInput(new Date());

  return (
    <>
      <SiteHeader />
      <main className="form-layout">
        <div className="form-aside">
          <p className="eyebrow">BANTU KOMUNITAS</p>
          <h1>
            Satu laporan bisa membuat <em>hari seseorang.</em>
          </h1>
          <p>
            Berikan detail yang cukup agar pemilik barang dapat mengenalinya.
            Demi keamanan, jangan cantumkan semua ciri khusus barang yang
            ditemukan.
          </p>
          <div className="aside-tip">
            <span>✦</span>
            <p>
              <strong>Tips aman</strong>
              <br />
              Simpan satu ciri unik sebagai bukti verifikasi saat pemilik
              mengajukan klaim.
            </p>
          </div>
        </div>
        <section className="form-card">
          <div className="form-card-heading">
            <span className="step-badge">✳</span>
            <div>
              <h2>Buat laporan</h2>
              <p>Semua kolom bertanda wajib diisi.</p>
            </div>
          </div>
          <ReportForm
            locations={locations}
            initialValues={{
              type: "" as "LOST",
              category: "" as "OTHER",
              title: "",
              description: "",
              locationId: 0,
              occurredAt: nowInput,
              currentImagePath: null,
            }}
          />
        </section>
      </main>
      <Footer tagline="Terima kasih sudah saling membantu." />
    </>
  );
}
