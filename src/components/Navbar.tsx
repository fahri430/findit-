"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { logoutAction } from "@/app/actions";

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
}

export function Navbar({ user, unreadCount, variant = "site" }: NavbarProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("nav-open", open);
    return () => {
      document.body.classList.remove("nav-open");
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    const mq = window.matchMedia("(max-width: 680px)");
    const onMediaChange = (e: MediaQueryListEvent) => {
      if (!e.matches) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    mq.addEventListener?.("change", onMediaChange);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      mq.removeEventListener?.("change", onMediaChange);
    };
  }, [open]);

  if (variant === "auth") {
    return (
      <header className="site-header auth-header">
        <div className="nav-brand-group">
          <Link className="nav-back" href="/" aria-label="Kembali ke halaman awal">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </Link>
          <Link className="brand" href="/" aria-label="FindIt beranda">
            <span>
              findit<span className="brand-dot">.</span>
            </span>
          </Link>
        </div>
      </header>
    );
  }

  const initial = user?.fullName?.trim()
    ? user.fullName.trim().slice(0, 1).toUpperCase()
    : "U";

  return (
    <header className="site-header">
      <div className="nav-brand-group">
        <button
          className="nav-toggle"
          type="button"
          aria-label="Buka menu navigasi"
          aria-expanded={open}
          aria-controls="mobile-sidebar"
          onClick={() => setOpen((prev) => !prev)}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="17" x2="20" y2="17" />
          </svg>
          {user && unreadCount > 0 ? (
            <span className="nav-toggle-dot" aria-hidden="true" />
          ) : null}
        </button>
        <Link className="brand" href="/" aria-label="FindIt beranda">
          <span>
            findit<span className="brand-dot">.</span>
          </span>
        </Link>
      </div>

      <div
        className={`nav-backdrop${open ? " is-open" : ""}`}
        hidden={!open}
        onClick={() => setOpen(false)}
      />

      <nav
        id="mobile-sidebar"
        className={`main-nav${open ? " is-open" : ""}`}
        aria-label="Navigasi utama"
      >
        <div className="sidebar-head">
          <Link
            className="brand"
            href="/"
            aria-label="FindIt beranda"
            onClick={() => setOpen(false)}
          >
            <span>
              findit<span className="brand-dot">.</span>
            </span>
          </Link>
          <button
            className="sidebar-close"
            type="button"
            aria-label="Tutup menu navigasi"
            onClick={() => setOpen(false)}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          </button>
        </div>

        {user ? (
          <div className="sidebar-user">
            <span className="sidebar-avatar" aria-hidden="true">
              {initial}
            </span>
            <div className="sidebar-user-info">
              <strong>{user.fullName}</strong>
              <small>{user.email}</small>
            </div>
          </div>
        ) : null}

        <Link href="/reports" onClick={() => setOpen(false)}>
          Jelajahi
        </Link>
        {user ? (
          <>
            <Link href="/my-reports" onClick={() => setOpen(false)}>
              Laporan saya
            </Link>
            <Link href="/claims" onClick={() => setOpen(false)}>
              Klaim
            </Link>
            <Link
              href="/notifications"
              className="notification-link"
              aria-label="Notifikasi"
              onClick={() => setOpen(false)}
            >
              Notifikasi
              {unreadCount > 0 ? (
                <span className="notification-badge">{unreadCount}</span>
              ) : null}
            </Link>
            <Link href="/profile" onClick={() => setOpen(false)}>
              Profil
            </Link>
          </>
        ) : null}

        <div className="sidebar-footer">
          {!user ? (
            <>
              <Link
                className="button button-primary button-full"
                href="/login"
                onClick={() => setOpen(false)}
              >
                Login
              </Link>
              <Link
                className="button button-outline button-full"
                href="/register"
                onClick={() => setOpen(false)}
              >
                Daftar
              </Link>
            </>
          ) : (
            <form action={logoutAction}>
              <button className="button button-outline button-full" type="submit">
                Keluar
              </button>
            </form>
          )}
        </div>
      </nav>

      <div className="nav-actions">
        {!user ? (
          <Link className="nav-login" href="/login">
            Login
          </Link>
        ) : (
          <>
            <span className="user-greeting">{user.fullName}</span>
            <form action={logoutAction}>
              <button className="nav-login button-link" type="submit">
                Keluar
              </button>
            </form>
          </>
        )}
      </div>
    </header>
  );
}
