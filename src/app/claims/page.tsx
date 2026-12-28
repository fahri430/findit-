import type { Metadata } from "next";
import Link from "next/link";
import { decideClaimAction } from "@/app/actions";
import { Alerts } from "@/components/Alerts";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { requireUser } from "@/lib/auth";
import { getIncomingClaims, getMyClaims } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Klaim — FindIt Campus",
};

export default async function ClaimsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const user = await requireUser();
  const [myClaims, incomingClaims, sp] = await Promise.all([
    getMyClaims(user.id),
    getIncomingClaims(user.id),
    searchParams,
  ]);

  return (
    <>
      <SiteHeader />
      <main className="page-shell">
        <section className="page-intro">
          <p className="eyebrow">PANTAU PERKEMBANGAN</p>
          <h1>
            Kabar <em>klaim.</em>
          </h1>
          <p>
            Lihat klaim yang kamu kirim dan verifikasi permintaan untuk barang
            temuanmu.
          </p>
        </section>

        <Alerts success={sp.success} error={sp.error} />

        <section className="claim-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">KLAIM SAYA</p>
              <h2>Barang yang saya klaim</h2>
            </div>
          </div>
          {myClaims.map((claim) => (
            <article key={claim.id} className="claim-list-card">
              <div className="claim-card-info">
                <span className="claim-status">{claim.status}</span>
                <h3>
                  <Link href={`/reports/${claim.reportId}`}>
                    {claim.reportTitle}
                  </Link>
                </h3>
                <p>{claim.message}</p>
                <small>
                  Pelapor: <span>{claim.reportOwnerName}</span>
                </small>
              </div>
            </article>
          ))}
          {myClaims.length === 0 ? (
            <div className="empty-inline">
              Belum ada klaim yang kamu kirim.{" "}
              <Link href="/reports">Jelajahi barang temuan →</Link>
            </div>
          ) : null}
        </section>

        <section className="claim-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">PERLU TINDAKANMU</p>
              <h2>Klaim barang temuanmu</h2>
            </div>
          </div>
          {incomingClaims.map((claim) => (
            <article key={claim.id} className="claim-list-card incoming-card">
              <div className="claim-card-info">
                <span className="claim-status">{claim.status}</span>
                <h3>
                  <Link href={`/reports/${claim.reportId}`}>
                    {claim.reportTitle}
                  </Link>
                </h3>
                <p>{claim.message}</p>
                <small>
                  Dari <strong>{claim.claimantName}</strong>
                </small>
              </div>
              {claim.status === "PENDING" && claim.reportStatus === "OPEN" ? (
                <div className="claim-actions">
                  <form
                    action={decideClaimAction.bind(
                      null,
                      claim.id,
                      "ACCEPTED",
                      "/claims"
                    )}
                  >
                    <button
                      className="button button-primary button-small"
                      type="submit"
                    >
                      Setujui
                    </button>
                  </form>
                  <form
                    action={decideClaimAction.bind(
                      null,
                      claim.id,
                      "REJECTED",
                      "/claims"
                    )}
                  >
                    <button
                      className="button button-outline button-small"
                      type="submit"
                    >
                      Tolak
                    </button>
                  </form>
                </div>
              ) : null}
            </article>
          ))}
          {incomingClaims.length === 0 ? (
            <div className="empty-inline">
              Belum ada klaim untuk laporanmu.
            </div>
          ) : null}
        </section>
      </main>
      <Footer tagline="Informasi terpusat. Pengembalian tetap terverifikasi." />
    </>
  );
}
