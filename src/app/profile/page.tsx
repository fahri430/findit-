import type { Metadata } from "next";
import Link from "next/link";
import { logoutAction } from "@/app/actions";
import { ProfileForm } from "@/components/ProfileForm";
import { ProfileActivityTabs } from "@/components/ProfileActivityTabs";
import { ReportCard } from "@/components/ReportCard";
import { SiteHeader } from "@/components/SiteHeader";
import { requireUser } from "@/lib/auth";
import { formatDateTime } from "@/lib/constants";
import { getSavedReports, getUserComments } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profil saya — FindIt Campus",
};

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ activity?: string }>;
}) {
  const [user, params] = await Promise.all([requireUser(), searchParams]);
  const activeTab = params.activity === "saved" || params.activity === "comments"
    ? params.activity
    : null;
  const [savedReports, comments] = await Promise.all([
    activeTab === "saved" ? getSavedReports(user.id) : Promise.resolve([]),
    activeTab === "comments" ? getUserComments(user.id) : Promise.resolve([]),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="profile-page">
        <header className="profile-summary">
          <span className="profile-summary-avatar" aria-hidden="true">
            {user.fullName.trim().slice(0, 1).toUpperCase() || "U"}
          </span>
          <div>
            <strong>{user.fullName}</strong>
            <span>{user.email}</span>
          </div>
        </header>
        <section className="profile-editor">
          <ProfileForm
            initialFullName={user.fullName}
            initialNim={user.nim ?? ""}
            initialStudyProgram={user.studyProgram ?? ""}
          />
          <ProfileActivityTabs
            activeTab={activeTab}
            savedContent={savedReports.length > 0 ? (
              <div className="profile-saved-grid">
                {savedReports.map((report) => (
                  <ReportCard key={report.id} report={report} layout="home" isSaved />
                ))}
              </div>
            ) : (
              <p className="profile-activity-empty">Belum ada postingan yang disimpan.</p>
            )}
            commentsContent={comments.length > 0 ? (
              <div className="profile-comment-list">
                {comments.map((comment) => (
                  <article className="profile-comment-item" key={comment.id}>
                    <Link href={`/reports/${comment.reportId}`}>{comment.reportTitle}</Link>
                    <p>{comment.message || (comment.imagePath ? "Komentar dengan lampiran gambar" : "Komentar kosong")}</p>
                    <small>{formatDateTime(comment.createdAt)}</small>
                  </article>
                ))}
              </div>
            ) : (
              <p className="profile-activity-empty">Belum ada komentar yang kamu tulis.</p>
            )}
          />
          <form className="profile-logout-form" action={logoutAction}>
            <button className="button button-outline" type="submit">Logout</button>
          </form>
        </section>
      </main>
    </>
  );
}
