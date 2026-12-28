import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminUserForm } from "@/components/AdminUserForm";
import { SiteHeader } from "@/components/SiteHeader";
import { requireAdmin } from "@/lib/auth";
import { getAdminUserById } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit pengguna — FindIt Campus",
};

export default async function AdminEditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  const { id } = await params;
  const userId = Number(id);
  if (!Number.isInteger(userId) || userId <= 0) {
    notFound();
  }
  if (userId === admin.id) {
    redirect("/profile");
  }

  const targetUser = await getAdminUserById(userId);
  if (!targetUser) {
    notFound();
  }

  return (
    <>
      <SiteHeader />
      <main className="form-layout">
        <div className="form-aside">
          <p className="eyebrow">ADMIN FINDIT</p>
          <h1>
            Kelola akun <em>pengguna.</em>
          </h1>
          <p>
            Gunakan data kampus yang benar. Perubahan akses akan memengaruhi
            hak akses akun tersebut.
          </p>
        </div>
        <section className="form-card">
          <div className="form-card-heading">
            <span className="step-badge" aria-hidden="true">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 21a8 8 0 0 0-16 0" />
                <circle cx="12" cy="8" r="4.5" />
              </svg>
            </span>
            <div>
              <h2>Edit pengguna</h2>
              <p>Data identitas dan akses akun.</p>
            </div>
          </div>
          <AdminUserForm
            editMode
            userId={targetUser.id}
            initialValues={{
              fullName: targetUser.fullName,
              email: targetUser.email,
              nim: targetUser.nim ?? "",
              studyProgram: targetUser.studyProgram ?? "",
              role: targetUser.role,
            }}
          />
        </section>
      </main>
    </>
  );
}
