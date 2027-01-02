"use client";

import { useOptimistic, useTransition } from "react";
import { toggleSavedReportAction } from "@/app/actions";

interface SaveReportButtonProps {
  reportId: number;
  reportTitle: string;
  isSaved: boolean;
}

export function SaveReportButton({ reportId, reportTitle, isSaved }: SaveReportButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [optimisticSaved, setOptimisticSaved] = useOptimistic(isSaved);

  function toggleSaved() {
    if (isPending) return;
    const nextSaved = !optimisticSaved;
    startTransition(async () => {
      setOptimisticSaved(nextSaved);
      try {
        await toggleSavedReportAction(reportId);
      } catch {
        setOptimisticSaved(isSaved);
      }
    });
  }

  return (
    <button
      className={`save-report-button${optimisticSaved ? " is-saved" : ""}`}
      type="button"
      onClick={toggleSaved}
      disabled={isPending}
      aria-label={optimisticSaved ? `Hapus ${reportTitle} dari simpanan` : `Simpan ${reportTitle}`}
      aria-pressed={optimisticSaved}
      title={optimisticSaved ? "Hapus dari simpanan" : "Simpan laporan"}
    >
      <svg viewBox="0 0 24 24" fill={optimisticSaved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 4.75h12v15l-6-4-6 4z" />
      </svg>
    </button>
  );
}
