import type { Metadata } from "next";
import { logoutAction } from "@/app/actions";
import { ProfileForm } from "@/components/ProfileForm";
import { SiteHeader } from "@/components/SiteHeader";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profil saya — FindIt Campus",
};

export default async function ProfilePage() {
  const user = await requireUser();

  return (
    <>
      <SiteHeader />
      <main className="form-layout">
        <div className="form-aside">
          <p className="eyebrow">AKUN FINDIT</p>
          <h1>
            Kenali dirimu di <em>komunitas.</em>
          </h1>
          <p>
            Nama, NIM, dan program studi akan ditampilkan bersama laporanmu
            agar warga kampus mudah mengenali pelapor.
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
              <h2>Edit profil</h2>
              <p>
                Email akun: <strong>{user.email}</strong>
              </p>
            </div>
          </div>
          <ProfileForm
            initialFullName={user.fullName}
            initialNim={user.nim ?? ""}
            initialStudyProgram={user.studyProgram ?? ""}
          />
          <form className="profile-logout-form" action={logoutAction}>
            <button className="button button-outline" type="submit">Keluar dari akun</button>
          </form>
        </section>
      </main>
    </>
  );
}
