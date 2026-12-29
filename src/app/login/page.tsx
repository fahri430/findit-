import type { Metadata } from "next";
import { Alerts } from "@/components/Alerts";
import { LoginForm } from "@/components/AuthForms";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Masuk — FindIt Campus",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string; logout?: string; error?: string }>;
}) {
  if (await getCurrentUser()) redirect("/reports");

  const params = await searchParams;

  return (
    <>
      <SiteHeader variant="auth" />
      <main className="auth-layout auth-layout-single">
        <div className="auth-page-header">
          <h2>Selamat datang</h2>
          <p>Masuk ke akun FindIt kamu.</p>
        </div>
        <section className="auth-card">
          <Alerts
            registered={params.registered}
            logout={params.logout}
            error={params.error}
          />
          <LoginForm />
        </section>
      </main>
      <Footer tagline="Komunitas kampus, saling bantu." />
    </>
  );
}
