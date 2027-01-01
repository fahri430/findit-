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
      <main className="profile-page">
        <header className="profile-summary">
          <span className="profile-summary-avatar" aria-hidden="true">
            {user.fullName.trim().slice(0, 1).toUpperCase() || "U"}
          </span>
          <div>
            <strong>{user.fullName}</strong>
            <span className="profile-summary-nim">NIM: {user.nim || "Belum diisi"}</span>
            <span>{user.email}</span>
          </div>
        </header>
        <section className="profile-editor">
          <ProfileForm
            initialFullName={user.fullName}
            initialNim={user.nim ?? ""}
            initialStudyProgram={user.studyProgram ?? ""}
          />
          <form className="profile-logout-form" action={logoutAction}>
            <button className="button button-outline" type="submit">Logout</button>
          </form>
        </section>
      </main>
    </>
  );
}
