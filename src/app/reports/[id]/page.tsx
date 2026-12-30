import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  decideClaimAction,
  deleteReportAction,
  markReturnedAction,
} from "@/app/actions";
import { Alerts } from "@/components/Alerts";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Footer } from "@/components/Footer";
import {
  AddCommentForm,
  ClaimSubmitForm,
  CommentManage,
} from "@/components/ReportDetailActions";
import { SiteHeader } from "@/components/SiteHeader";
import { getCurrentUser } from "@/lib/auth";
import {
  categoryIcon,
  categoryLabel,
  formatDateOnly,
  formatDateTime,
  reportStatusLabel,
} from "@/lib/constants";
import {
  getClaimsForReport,
  getCommentsForReport,
  getReportById,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const reportId = Number(id);
  if (!Number.isInteger(reportId) || reportId <= 0) {
    return { title: "Detail laporan — FindIt Campus" };
  }
  const report = await getReportById(reportId);
  return {
    title: report
      ? `${report.title} — FindIt Campus`
      : "Detail laporan — FindIt Campus",
  };
}

export default async function ReportDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const { id } = await params;
  const reportId = Number(id);
  if (!Number.isInteger(reportId) || reportId <= 0) {
    notFound();
  }

  const [report, currentUser, sp] = await Promise.all([
    getReportById(reportId),
    getCurrentUser(),
    searchParams,
  ]);

  if (!report) {
    notFound();
  }

  const isOwner = Boolean(currentUser && report.ownerId === currentUser.id);
  const canManage = Boolean(
    currentUser && (isOwner || currentUser.role === "ADMIN")
  );

  const [comments, claims] = await Promise.all([
    getCommentsForReport(reportId),
    isOwner ? getClaimsForReport(reportId) : Promise.resolve([]),
  ]);

  const ownerInitial = report.ownerName?.trim()
    ? report.ownerName.trim().slice(0, 1).toUpperCase()
    : "F";

  return (
    <>
      <SiteHeader />
      <main className="detail-layout">
        <div className="detail-main">
          <Link className="back-link" href="/reports">
            ← Kembali ke laporan
          </Link>
          <Alerts success={sp.success} error={sp.error} />

          <div
            className={`detail-illustration ${
              report.type === "FOUND"
                ? "illustration-found"
                : "illustration-lost"
            }`}
          >
            {report.imagePath ? (
              <img
                className="detail-report-image"
                src={report.imagePath}
                alt="Gambar barang pada laporan"
              />
            ) : (
              <span className="detail-object">
                {categoryIcon(report.category)}
              </span>
            )}
            <span className="report-type">
              {report.type === "FOUND" ? "Barang ditemukan" : "Barang hilang"}
            </span>
          </div>

          <div className="detail-heading">
            <div className="report-meta">
              <span>{categoryLabel(report.category)}</span>
              <span>{reportStatusLabel(report.status)}</span>
            </div>
            <h1>{report.title}</h1>
          </div>

          <div className="detail-facts">
            <div>
              <span className="fact-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
              </span>
              <span>
                <small>Lokasi</small>
                <strong>{report.locationName}</strong>
              </span>
            </div>
            <div>
              <span className="fact-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m3 0h2m-7 4h2m3 0h2" /></svg>
              </span>
              <span>
                <small>Tanggal kejadian</small>
                <strong>{formatDateOnly(report.occurredAt)}</strong>
              </span>
            </div>
          </div>

          <section className="detail-description">
            <h2>Deskripsi barang</h2>
            <p>{report.description}</p>
          </section>

          <section id="komentar" className="comments-section">
            <div className="section-heading">
              <div>
                <h2>Komentar</h2>
              </div>
              <span className="admin-count">{comments.length} komentar</span>
            </div>

            {comments.map((comment) => (
              <article key={comment.id} className="comment-card">
                <div className="comment-heading">
                  <strong>{comment.authorName}</strong>
                  <span>{formatDateTime(comment.createdAt)}</span>
                </div>
                {comment.message ? (
                  <p className="comment-message">{comment.message}</p>
                ) : null}
                {comment.imagePath ? (
                  <img
                    className="comment-image"
                    src={comment.imagePath}
                    alt="Gambar lampiran komentar"
                  />
                ) : null}
                {currentUser &&
                (currentUser.role === "ADMIN" ||
                  comment.authorId === currentUser.id) ? (
                  <CommentManage
                    commentId={comment.id}
                    reportId={report.id}
                    initialMessage={comment.message}
                  />
                ) : null}
              </article>
            ))}

            {comments.length === 0 ? (
              <p className="empty-inline">
                Belum ada komentar pada laporan ini.
              </p>
            ) : null}

            {currentUser ? (
              <AddCommentForm reportId={report.id} />
            ) : (
              <Link className="button button-outline" href="/login">
                Masuk untuk berkomentar
              </Link>
            )}
          </section>

          {isOwner && claims.length > 0 ? (
            <section className="owner-claims">
              <h2>Klaim untuk laporan ini</h2>
              {claims.map((claim) => (
                <article key={claim.id} className="incoming-claim">
                  <div className="claim-topline">
                    <strong>{claim.claimantName}</strong>
                    <span className="claim-status">{claim.status}</span>
                  </div>
                  <p>{claim.message}</p>
                  {claim.status === "PENDING" && report.status === "OPEN" ? (
                    <div className="claim-actions">
                      <form
                        action={decideClaimAction.bind(
                          null,
                          claim.id,
                          "ACCEPTED",
                          `/reports/${report.id}`
                        )}
                      >
                        <button
                          className="button button-primary button-small"
                          type="submit"
                        >
                          Setujui klaim
                        </button>
                      </form>
                      <form
                        action={decideClaimAction.bind(
                          null,
                          claim.id,
                          "REJECTED",
                          `/reports/${report.id}`
                        )}
                      >
                        <button
                          className="button button-outline button-small"
                          type="submit"
                        >
                          Tolak
                        </button>
                      </form>
                    </div>
                  ) : null}
                </article>
              ))}
            </section>
          ) : null}
        </div>

        <aside className="detail-sidebar">
          <div className="owner-card">
            <div className="owner-avatar">{ownerInitial}</div>
            <div>
              <small>Dilaporkan oleh</small>
              <strong>{report.ownerName}</strong>
              {report.ownerNim ? <small>{`NIM ${report.ownerNim}`}</small> : null}
              {report.ownerStudyProgram ? (
                <small>{report.ownerStudyProgram}</small>
              ) : null}
            </div>
          </div>

          {canManage ? (
            <div className="claim-box">
              <h2>Kelola laporan</h2>
              <Link
                className="button button-outline button-full"
                href={`/reports/${report.id}/edit`}
              >
                Edit laporan
              </Link>
              <form action={deleteReportAction.bind(null, report.id)}>
                <ConfirmButton
                  className="button button-danger button-full"
                  label="Hapus laporan"
                  message="Hapus laporan ini beserta komentar, klaim, dan notifikasi terkait?"
                />
              </form>
            </div>
          ) : null}

          <p className="privacy-note">
            Untuk menjaga privasi, hubungi pelapor melalui klaim FindIt. Jangan
            bagikan informasi pribadi di ruang publik.
          </p>

          {report.type === "FOUND" && report.status === "OPEN" && !isOwner ? (
            <div className="claim-box">
              <h2>Ini barangmu?</h2>
              <p>
                Ceritakan ciri khusus barang ini agar pemilik laporan dapat
                memverifikasi klaimmu.
              </p>
              {!currentUser ? (
                <div className="claim-login">
                  <Link className="button button-primary button-full" href="/login">
                    Masuk untuk mengklaim
                  </Link>
                  <small>
                    Belum punya akun? <Link href="/register">Daftar gratis</Link>
                  </small>
                </div>
              ) : (
                <ClaimSubmitForm reportId={report.id} />
              )}
            </div>
          ) : null}

          {report.type === "FOUND" && report.status !== "OPEN" ? (
            <div className="claim-box muted-box">
              <h2>Laporan sedang diproses</h2>
              <p>
                Terima kasih, barang ini sudah memiliki klaim atau telah
                dikembalikan.
              </p>
            </div>
          ) : null}

          {report.type === "LOST" ? (
            <div className="claim-box muted-box">
              <h2>Menemukan barang ini?</h2>
              <p>
                Buat laporan temuan baru dan sebutkan informasi ini agar
                pemiliknya bisa menemukannya.
              </p>
              <Link
                className="button button-outline button-full"
                href="/reports/new"
              >
                Laporkan barang temuan
              </Link>
            </div>
          ) : null}

          {isOwner && report.status === "CLAIMED" ? (
            <form action={markReturnedAction.bind(null, report.id)}>
              <button
                className="button button-primary button-full"
                type="submit"
              >
                Tandai sudah dikembalikan ✓
              </button>
            </form>
          ) : null}
        </aside>
      </main>
      <Footer tagline="Barang yang kembali, satu cerita baik lagi." />
    </>
  );
}
