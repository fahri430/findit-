"use client";

import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

interface ProfileActivityTabsProps {
  activeTab: "saved" | "comments" | null;
  savedContent: ReactNode;
  commentsContent: ReactNode;
}

export function ProfileActivityTabs({
  activeTab,
  savedContent,
  commentsContent,
}: ProfileActivityTabsProps) {
  const router = useRouter();
  const pathname = usePathname();

  function selectTab(tab: "saved" | "comments") {
    if (activeTab === tab) {
      router.replace(pathname, { scroll: false });
      return;
    }
    router.push(`${pathname}?activity=${tab}`, { scroll: false });
  }

  return (
    <div className="profile-activity">
      <div className="profile-activity-tabs" role="tablist" aria-label="Aktivitas profil">
        <button
          className={activeTab === "saved" ? "is-active" : ""}
          type="button"
          role="tab"
          aria-label="Postingan tersimpan"
          aria-selected={activeTab === "saved"}
          aria-controls="profile-saved-panel"
          onClick={() => selectTab("saved")}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 4.75h12v15l-6-4-6 4z" fill="currentColor" />
          </svg>
        </button>
        <button
          className={activeTab === "comments" ? "is-active" : ""}
          type="button"
          role="tab"
          aria-label="Komentar saya"
          aria-selected={activeTab === "comments"}
          aria-controls="profile-comments-panel"
          onClick={() => selectTab("comments")}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5 8 8 0 0 1-3.5-.8L4 20l1.8-4.1a7.5 7.5 0 1 1 14.2-4.4Z" fill="currentColor" />
            <circle cx="9" cy="11.5" r=".8" fill="#FFFFFF" stroke="none" />
            <circle cx="12.5" cy="11.5" r=".8" fill="#FFFFFF" stroke="none" />
            <circle cx="16" cy="11.5" r=".8" fill="#FFFFFF" stroke="none" />
          </svg>
        </button>
      </div>
      {activeTab === "saved" ? (
        <section className="profile-activity-panel" id="profile-saved-panel" role="tabpanel" aria-label="Postingan tersimpan">
          {savedContent}
        </section>
      ) : null}
      {activeTab === "comments" ? (
        <section className="profile-activity-panel" id="profile-comments-panel" role="tabpanel" aria-label="Komentar saya">
          {commentsContent}
        </section>
      ) : null}
    </div>
  );
}
