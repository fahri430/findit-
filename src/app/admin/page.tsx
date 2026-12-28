import type { Metadata } from "next";
import Link from "next/link";
import {
  adminDeleteReportAction,
  adminDeleteUserAction,
} from "@/app/actions";
import { AdminChart } from "@/components/AdminChart";
import { Alerts } from "@/components/Alerts";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { requireAdmin } from "@/lib/auth";
import {
  adminStatusLabel,
  categoryLabel,
  formatDateOnly,
} from "@/lib/constants";
import { getAdminDashboardData } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — FindIt Campus",
  description: "Dashboard admin FindIt Campus",
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const admin = await requireAdmin();
  const [{ users, reports, userCount, reportCount, pendingClaimCount, chartData }, sp] =
    await Promise.all([getAdminDashboardData(), searchParams]);

  return (
    <>
      <SiteHeader />
      <main className="page-shell admin-shell">
        <section className="page-intro admin-intro">
          <p className="eyebrow">RUANG PENGELOLA</p>
          <h1>
            Dashboard <em>admin.</em>
          </h1>
          <p>
            Kelola komunitas FindIt dan pastikan setiap laporan ditangani
            dengan baik.
          </p>
        </section>

        <Alerts success={sp.success} error={sp.error} />

        <section className="admin-stats" aria-label="Ringkasan">
          <article className="admin-stat">
            <span className="admin-stat-icon">♙</span>
            <div>
              <strong>{userCount}</strong>
              <small>Pengguna terdaftar</small>
            </div>
          </article>
          <article className="admin-stat">
            <span className="admin-stat-icon">▤</span>
            <div>
              <strong>{reportCount}</strong>
              <small>Total laporan</small>
            </div>
          </article>
          <article className="admin-stat">
            <span className="admin-stat-icon">◷</span>
            <div>
              <strong>{pendingClaimCount}</strong>
              <small>Klaim menunggu</small>
            </div>
          </article>
        </section>

        <AdminChart chartData={chartData} />

        <nav className="admin-anchor-nav" aria-label="Bagian dashboard">
          <a href="#laporan">Moderasi laporan</a>
          <a href="#pengguna">Pengguna &amp; role</a>
        </nav>

        <section id="laporan" className="admin-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">MODERASI</p>
              <h2>Semua laporan</h2>
            </div>
            <span className="admin-count">{reports.length} laporan</span>
          </div>

          {reports.length > 0 ? (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Barang</th>
                    <th>Jenis</th>
                    <th>Pelapor</th>
                    <th>Lokasi</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((report) => (
                    <tr key={report.id}>
                      <td data-label="Barang">
                        <Link
                          className="admin-item-link"
                          href={`/reports/${report.id}`}
                        >
                          {report.title}
                        </Link>
                        <small className="table-subtext">
                          {categoryLabel(report.category)}
                        </small>
                      </td>
                      <td data-label="Jenis">
                        <span
                          className={`table-pill ${
                            report.type === "FOUND" ? "pill-found" : "pill-lost"
                          }`}
                        >
                          {report.type === "FOUND" ? "Ditemukan" : "Hilang"}
                        </span>
                      </td>
                      <td data-label="Pelapor">{report.ownerName}</td>
                      <td data-label="Lokasi">{report.locationName}</td>
                      <td data-label="Status">
                        {adminStatusLabel(report.status)}
                      </td>
                      <td data-label="Aksi">
                        <div className="admin-row-actions">
                          <Link
                            className="button button-outline button-small"
                            href={`/reports/${report.id}/edit`}
                          >
                            Edit
                          </Link>
                          <form
                            className="admin-action-form"
                            action={adminDeleteReportAction.bind(
                              null,
                              report.id
                            )}
                          >
                            <ConfirmButton
                              className="button button-danger button-small"
                              label="Hapus"
                              message="Hapus laporan ini beserta semua data terkait?"
                            />
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-inline">
              Belum ada laporan untuk dimoderasi.
            </div>
          )}
        </section>

        <section id="pengguna" className="admin-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">AKSES KOMUNITAS</p>
              <h2>Pengguna &amp; role</h2>
            </div>
            <div className="section-heading-actions">
              <span className="admin-count">{users.length} pengguna</span>
              <Link
                className="button button-primary button-small"
                href="/admin/users/new"
              >
                ＋ Tambah pengguna
              </Link>
            </div>
          </div>

          {users.length > 0 ? (
            <div className="admin-table-wrap">
              <table className="admin-table users-table">
                <thead>
                  <tr>
                    <th>Pengguna</th>
                    <th>Email</th>
                    <th>NIM / Prodi</th>
                    <th>Bergabung</th>
                    <th>Role</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td data-label="Pengguna">
                        <span className="admin-user-name">
                          <span className="user-avatar">
                            {user.fullName.trim().slice(0, 1).toUpperCase() ||
                              "U"}
                          </span>
                          <strong>{user.fullName}</strong>
                        </span>
                      </td>
                      <td data-label="Email" className="email-cell">
                        {user.email}
                      </td>
                      <td data-label="NIM / Prodi">
                        <span>{user.nim || "—"}</span>
                        <small className="table-subtext">
                          {user.studyProgram || "—"}
                        </small>
                      </td>
                      <td data-label="Bergabung">
                        {formatDateOnly(user.createdAt)}
                      </td>
                      <td data-label="Role">
                        <span
                          className={`role-badge${
                            user.role === "ADMIN" ? " role-admin" : ""
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td data-label="Aksi">
                        {user.id !== admin.id ? (
                          <div className="admin-row-actions">
                            <Link
                              className="button button-outline button-small"
                              href={`/admin/users/${user.id}/edit`}
                            >
                              Edit
                            </Link>
                            <form
                              action={adminDeleteUserAction.bind(null, user.id)}
                            >
                              <ConfirmButton
                                className="button button-danger button-small"
                                label="Hapus"
                                message="Hapus akun dan seluruh laporan/klaim pengguna ini?"
                              />
                            </form>
                          </div>
                        ) : (
                          <span className="table-subtext">
                            Gunakan menu Profil
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          <p className="admin-footnote">
            Role akun yang sedang digunakan tidak dapat diubah dari dashboard
            ini.
          </p>
        </section>
      </main>
      <Footer tagline="Panel pengelolaan FindIt." />
    </>
  );
}
