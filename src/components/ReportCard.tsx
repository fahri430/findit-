import Link from "next/link";
import {
  abbreviate,
  categoryIcon,
  categoryLabel,
  reportStatusLabel,
} from "@/lib/constants";
import { ReportSummary } from "@/lib/queries";

interface ReportCardProps {
  report: ReportSummary;
  showSnippetAndAuthor?: boolean;
  compactStatus?: boolean;
  foundLabel?: string;
}

export function ReportCard({
  report,
  showSnippetAndAuthor = false,
  compactStatus = false,
  foundLabel = "Ditemukan",
}: ReportCardProps) {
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
        <h3>
          <Link href={`/reports/${report.id}`}>{report.title}</Link>
        </h3>
        <p className="report-location">
          <span aria-hidden="true">⌖</span> <span>{report.locationName}</span>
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
