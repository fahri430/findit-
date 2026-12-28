import type { Metadata } from "next";
import Link from "next/link";
import { markNotificationReadAction } from "@/app/actions";
import { Alerts } from "@/components/Alerts";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { requireUser } from "@/lib/auth";
import { formatDateTime } from "@/lib/constants";
import { getNotificationsForUser } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Notifikasi — FindIt Campus",
};

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const user = await requireUser();
  const [notifications, sp] = await Promise.all([
    getNotificationsForUser(user.id),
    searchParams,
  ]);

  return (
    <>
      <SiteHeader />
      <main className="page-shell">
        <section className="page-intro">
          <p className="eyebrow">PEMBARUAN UNTUKMU</p>
          <h1>
            Notifikasi <em>FindIt.</em>
          </h1>
          <p>
            Kami memberi tahu jika ada temuan yang mungkin cocok dengan barang
            hilangmu.
          </p>
        </section>

        <Alerts success={sp.success} error={sp.error} />

        {notifications.length > 0 ? (
          <section className="notification-list">
            {notifications.map((notification) => (
              <article
                key={notification.id}
                className={`notification-card${
                  notification.read ? "" : " notification-unread"
                }`}
              >
                <span className="notification-icon" aria-hidden="true">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                </span>
                <div className="notification-content">
                  <p>{notification.message}</p>
                  <small>{formatDateTime(notification.createdAt)}</small>
                </div>
                <form
                  action={markNotificationReadAction.bind(
                    null,
                    notification.id
                  )}
                >
                  <button
                    className="button button-outline button-small"
                    type="submit"
                  >
                    Lihat laporan
                  </button>
                </form>
              </article>
            ))}
          </section>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">✳</span>
            <h3>Belum ada notifikasi</h3>
            <p>Notifikasi kecocokan akan muncul di sini.</p>
            <Link className="button button-outline" href="/reports">
              Jelajahi laporan
            </Link>
          </div>
        )}
      </main>
      <Footer tagline="Komunitas kampus, saling bantu." />
    </>
  );
}
