"use client";

import { useRef, useState } from "react";
import { setSavedReportAction } from "@/app/actions";

interface SaveReportButtonProps {
  reportId: number;
  reportTitle: string;
  isSaved: boolean;
}

export function SaveReportButton({ reportId, reportTitle, isSaved }: SaveReportButtonProps) {
  const [saved, setSaved] = useState(isSaved);
  const savedRef = useRef(isSaved);
  const persistedRef = useRef(isSaved);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  function toggleSaved() {
    const nextSaved = !savedRef.current;
    savedRef.current = nextSaved;
    setSaved(nextSaved);
    saveQueue.current = saveQueue.current.then(async () => {
      await setSavedReportAction(reportId, nextSaved);
      persistedRef.current = nextSaved;
    }).catch(() => {
      if (savedRef.current === nextSaved) {
        savedRef.current = persistedRef.current;
        setSaved(persistedRef.current);
      }
    });
  }

  return (
    <button
      className={`save-report-button${saved ? " is-saved" : ""}`}
      type="button"
      onClick={toggleSaved}
      aria-label={saved ? `Hapus ${reportTitle} dari simpanan` : `Simpan ${reportTitle}`}
      aria-pressed={saved}
      title={saved ? "Hapus dari simpanan" : "Simpan laporan"}
    >
      <svg viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 4.75h12v15l-6-4-6 4z" />
      </svg>
    </button>
  );
}
