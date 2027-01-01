"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";

export interface NavbarUser {
  id: number;
  fullName: string;
  email: string;
  role: "USER" | "ADMIN";
}

interface NavbarProps {
  user: NavbarUser | null;
  unreadCount: number;
  variant?: "site" | "auth";
  searchControls?: ReactNode;
}

function NavigationIcon({ name }: { name: "home" | "reports" | "claims" | "profile" | "notification" }) {
  const shared = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  if (name === "home") {
    return <svg {...shared}><path d="m3 10 9-7 9 7" /><path d="M5 9v12h14V9M9 21v-7h6v7" /></svg>;
  }
  if (name === "reports") {
    return <svg {...shared}><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6M9 16h4" /></svg>;
  }
  if (name === "claims") {
    return <svg {...shared}><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></svg>;
  }
  if (name === "profile") {
    return <svg {...shared}><circle cx="12" cy="8" r="4" /><path d="M4.5 21a7.5 7.5 0 0 1 15 0" /></svg>;
  }
  return <svg {...shared}><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></svg>;
}

export function Navbar({ user, unreadCount, variant = "site", searchControls }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isNotificationsPage = pathname.startsWith("/notifications");

  if (variant === "auth") {
    return (
      <header className="site-header auth-header">
        <div className="nav-brand-group">
          <Link className="nav-back" href="/" aria-label="Kembali ke halaman awal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </Link>
          <Link className="brand" href="/" aria-label="FindIt beranda">
            <span>findit<span className="brand-dot">.</span></span>
          </Link>
        </div>
      </header>
    );
  }

  return (
    <>
      <header className="site-header">
        <div className="nav-brand-group">
          {isNotificationsPage ? (
            <>
              <button className="nav-back" type="button" aria-label="Kembali ke halaman sebelumnya" onClick={() => router.back()}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="19" y1="12" x2="5" y2="12" />
                  <polyline points="12 19 5 12 12 5" />
                </svg>
              </button>
              <h1 className="notification-page-title">Notifikasi</h1>
            </>
          ) : (
            <Link className="brand" href={user ? "/reports" : "/"} aria-label="FindIt beranda">
              <span>findit<span className="brand-dot">.</span></span>
            </Link>
          )}
        </div>
        <div className="nav-actions">
          {searchControls}
          {user && !isNotificationsPage ? (
            <Link href="/notifications" className="top-notification-link" aria-label={`Notifikasi${unreadCount > 0 ? `, ${unreadCount} belum dibaca` : ""}`} title="Notifikasi">
              <NavigationIcon name="notification" />
              {unreadCount > 0 ? <span className="notification-badge">{unreadCount}</span> : null}
            </Link>
          ) : (
            <>
              <Link className="nav-login" href="/login">Login</Link>
            </>
          )}
        </div>
      </header>
      {user && !isNotificationsPage ? (
        <nav className="bottom-nav" aria-label="Navigasi utama">
          <Link href="/reports" prefetch className={pathname === "/reports" ? "is-active" : ""} aria-current={pathname === "/reports" ? "page" : undefined}>
            <NavigationIcon name="home" /><span>Home</span>
          </Link>
          <Link href="/my-reports" prefetch className={pathname.startsWith("/my-reports") ? "is-active" : ""} aria-current={pathname.startsWith("/my-reports") ? "page" : undefined}>
            <NavigationIcon name="reports" /><span>Laporan saya</span>
          </Link>
          <Link href="/claims" prefetch className={pathname.startsWith("/claims") ? "is-active" : ""} aria-current={pathname.startsWith("/claims") ? "page" : undefined}>
            <NavigationIcon name="claims" /><span>Klaim</span>
          </Link>
          <Link href="/profile" prefetch className={pathname.startsWith("/profile") ? "is-active" : ""} aria-current={pathname.startsWith("/profile") ? "page" : undefined}>
            <NavigationIcon name="profile" /><span>Profil</span>
          </Link>
        </nav>
      ) : null}
    </>
  );
}
