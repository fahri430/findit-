"use client";

import { useEffect, useState } from "react";
import { logoutAction } from "@/app/actions";

export function LogoutConfirmation() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <>
      <div className="profile-logout-form">
        <button className="button button-outline" type="button" onClick={() => setIsOpen(true)}>
          Logout
        </button>
      </div>
      {isOpen ? (
        <div className="logout-confirm-backdrop" onClick={() => setIsOpen(false)}>
          <section
            className="logout-confirm-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="logout-confirm-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="logout-confirm-title">Apakah Anda yakin ingin keluar?</h2>
            <div className="logout-confirm-actions">
              <button className="button logout-cancel-button" type="button" onClick={() => setIsOpen(false)}>
                Tidak
              </button>
              <form action={logoutAction}>
                <button className="button button-primary" type="submit">Keluar</button>
              </form>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
