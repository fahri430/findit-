import type { Metadata } from "next";
import Link from "next/link";
import { Alerts } from "@/components/Alerts";
import { Footer } from "@/components/Footer";
import { ReportCard } from "@/components/ReportCard";
import { SiteHeader } from "@/components/SiteHeader";
import { requireUser } from "@/lib/auth";
import { getMyReports, getSavedReportIds } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Laporan saya — FindIt Campus",
};

export default async function MyReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const user = await requireUser();
  const [reports, sp] = await Promise.all([
    getMyReports(user.id),
    searchParams,
  ]);
  const savedReportIds = await getSavedReportIds(user.id, reports.map((report) => report.id));

  return (
    <>
      <SiteHeader />
      <main className="page-shell my-reports-page">
        <Alerts success={sp.success} error={sp.error} />

        <div className="results-heading">
          <span>
            <strong>{reports.length}</strong> laporan dibuat
          </span>
          <Link className="button button-primary button-small" href="/reports/new">
            ＋ Buat laporan
          </Link>
        </div>

        {reports.length > 0 ? (
          <div className="report-grid">
            {reports.map((report) => (
              <ReportCard key={report.id} report={report} compactStatus isSaved={savedReportIds.has(report.id)} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">✳</span>
            <h3>Belum ada laporan darimu</h3>
            <p>Bagikan barang yang hilang atau temuan pertamamu.</p>
            <Link className="button button-primary" href="/reports/new">
              Buat laporan
            </Link>
          </div>
        )}
      </main>
      <Footer tagline="Terima kasih sudah saling membantu." />
    </>
  );
}
