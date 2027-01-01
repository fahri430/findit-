import Link from "next/link";
import { toggleSavedReportAction } from "@/app/actions";
import {
  abbreviate,
  categoryIcon,
  categoryLabel,
  formatDateOnly,
  reportStatusLabel,
} from "@/lib/constants";
import { ReportSummary } from "@/lib/queries";

interface ReportCardProps {
  report: ReportSummary;
  showSnippetAndAuthor?: boolean;
  compactStatus?: boolean;
  foundLabel?: string;
  layout?: "default" | "home";
  isSaved?: boolean;
}

export function ReportCard({
  report,
  showSnippetAndAuthor = false,
  compactStatus = false,
  foundLabel = "Ditemukan",
  layout = "default",
  isSaved = false,
}: ReportCardProps) {
  const saveButton = (
    <form className="save-report-form" action={toggleSavedReportAction.bind(null, report.id)}>
      <button
        className={`save-report-button${isSaved ? " is-saved" : ""}`}
        type="submit"
        aria-label={isSaved ? `Hapus ${report.title} dari simpanan` : `Simpan ${report.title}`}
        aria-pressed={isSaved}
        title={isSaved ? "Hapus dari simpanan" : "Simpan laporan"}
      >
        <svg viewBox="0 0 24 24" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 4.75h12v15l-6-4-6 4z" />
        </svg>
      </button>
    </form>
  );

  if (layout === "home") {
    return (
      <article className="report-card home-report-card">
        <div className={`report-illustration ${report.type === "FOUND" ? "illustration-found" : "illustration-lost"}`}>
          {report.imagePath ? (
            <img className="report-card-image" src={report.imagePath} alt={`Gambar ${report.title}`} loading="lazy" decoding="async" />
          ) : (
            <svg className="home-report-placeholder-icon" viewBox="0 0 48 48" width="38" height="38" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="7" y="9" width="34" height="30" rx="4" /><circle cx="18" cy="20" r="3" /><path d="m10 34 10-9 6 5 5-4 7 8" />
            </svg>
          )}
          <span className="report-type home-report-type">{report.type === "FOUND" ? "Ditemukan" : "Kehilangan"}</span>
        </div>
        <div className="home-report-card-body">
          <div className="home-report-title-row">
            <h3><Link href={`/reports/${report.id}`}>{report.title}</Link></h3>
            {saveButton}
          </div>
          <div className="home-report-details">
            <div className="home-report-detail">
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
              <p>{report.locationName}</p>
            </div>
            <div className="home-report-detail">
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m3 0h2m-7 4h2m3 0h2" /></svg>
              <p>{formatDateOnly(report.occurredAt)}</p>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="report-card">
      <div
        className={`report-illustration ${
          report.type === "FOUND" ? "illustration-found" : "illustration-lost"
        }`}
      >
        {report.imagePath ? (
          <img
            className="report-card-image"
            src={report.imagePath}
            alt="Gambar barang pada laporan"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="category-icon">{categoryIcon(report.category)}</span>
        )}
        <span className="report-type">
          {report.type === "FOUND" ? foundLabel : "Hilang"}
        </span>
      </div>
      <div className="report-card-body">
        <div className="report-meta">
          <span>{categoryLabel(report.category)}</span>
          <span>{reportStatusLabel(report.status, compactStatus)}</span>
        </div>
        <div className="report-card-title-row">
          <h3><Link href={`/reports/${report.id}`}>{report.title}</Link></h3>
          {saveButton}
        </div>
        <p className="report-location">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
          <span>{report.locationName}</span>
        </p>
        <p className="report-date">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m3 0h2m-7 4h2m3 0h2" /></svg>
          <span>{formatDateOnly(report.occurredAt)}</span>
        </p>
        {showSnippetAndAuthor ? (
          <>
            <p className="report-snippet">
              {abbreviate(report.description, 100)}
            </p>
            <p className="report-author">
              <span>{report.ownerName}</span>
              {report.ownerNim ? <span>{` · NIM ${report.ownerNim}`}</span> : null}
              {report.ownerStudyProgram ? (
                <span>{` · ${report.ownerStudyProgram}`}</span>
              ) : null}
            </p>
          </>
        ) : null}
      </div>
    </article>
  );
}
