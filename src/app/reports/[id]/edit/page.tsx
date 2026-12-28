import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Footer } from "@/components/Footer";
import { ReportForm } from "@/components/ReportForm";
import { SiteHeader } from "@/components/SiteHeader";
import { requireUser } from "@/lib/auth";
import { formatDateTimeInput } from "@/lib/constants";
import { getLocations, getReportById } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit laporan — FindIt Campus",
};

export default async function EditReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const reportId = Number(id);
  if (!Number.isInteger(reportId) || reportId <= 0) {
    notFound();
  }

  const [report, locations] = await Promise.all([
    getReportById(reportId),
    getLocations(),
  ]);

  if (!report) {
    notFound();
  }
  if (user.role !== "ADMIN" && report.ownerId !== user.id) {
    redirect(`/reports/${reportId}`);
  }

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
              <h2>Edit laporan</h2>
              <p>Semua kolom bertanda wajib diisi.</p>
            </div>
          </div>
          <ReportForm
            locations={locations}
            editMode
            reportId={report.id}
            initialValues={{
              type: report.type,
              category: report.category,
              title: report.title,
              description: report.description,
              locationId: report.locationId,
              occurredAt: formatDateTimeInput(report.occurredAt),
              currentImagePath: report.imagePath,
            }}
          />
        </section>
      </main>
      <Footer tagline="Terima kasih sudah saling membantu." />
    </>
  );
}
