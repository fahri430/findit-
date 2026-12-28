import type { Metadata } from "next";
import { RegisterForm } from "@/components/AuthForms";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Buat akun — FindIt Campus",
};

export default function RegisterPage() {
  return (
    <>
      <SiteHeader variant="auth" />
      <main className="auth-layout auth-layout-single">
        <div className="auth-page-header">
          <h2>Buat akun baru</h2>
          <p>Daftar hanya dalam beberapa detik</p>
        </div>
        <section className="auth-card">
          <RegisterForm />
        </section>
      </main>
      <Footer tagline="Komunitas kampus, saling bantu." />
    </>
  );
}
