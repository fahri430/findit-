"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ITEM_CATEGORIES } from "@/lib/constants";
import type { ItemCategory, ReportType } from "@/lib/constants";
import type { LocationItem } from "@/lib/queries";

interface ReportSearchToolbarProps {
  action?: string;
  queryText?: string;
  selectedType?: ReportType | "";
  selectedCategory?: ItemCategory | "";
  locationId?: number;
  selectedDate?: string;
  selectedSort?: "latest" | "oldest" | "";
  locations: LocationItem[];
}

export function ReportSearchToolbar({
  action = "/reports",
  queryText = "",
  selectedType = "",
  selectedCategory = "",
  locationId,
  selectedDate = "",
  selectedSort = "",
  locations,
}: ReportSearchToolbarProps) {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    if (!searchOpen) return;
    document.body.classList.add("search-open");
    return () => document.body.classList.remove("search-open");
  }, [searchOpen]);

  function applySort(sort: "latest" | "oldest", form: HTMLFormElement | null) {
    if (!form) return;
    const params = new URLSearchParams();
    new FormData(form).forEach((value, key) => {
      if (typeof value === "string" && value) params.set(key, value);
    });
    if (selectedSort === sort) params.delete("sort");
    else params.set("sort", sort);
    params.delete("page");
    const query = params.toString();
    window.location.assign(query ? `${action}?${query}` : action);
  }

  return (
    <>
      <form className="search-toolbar" action={action} method="get">
        <input type="hidden" name="q" value={queryText} />
        <button className="nav-icon-button search-trigger" type="button" aria-label="Cari laporan" title="Cari laporan" onClick={() => setSearchOpen(true)}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="7" /><path d="m16 16 4 4" /></svg>
        </button>
        <details className="report-sort">
          <summary aria-label="Urutkan laporan" title="Urutkan laporan">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M7 19V5m0 0L3.5 8.5M7 5l3.5 3.5M17 5v14m0 0 3.5-3.5M17 19l-3.5-3.5" /></svg>
          </summary>
          <div className="report-sort-panel">
            <strong>Urutkan laporan</strong>
            <button className={`sort-option${selectedSort === "latest" ? " is-selected" : ""}`} type="button" aria-pressed={selectedSort === "latest"} onClick={(event) => applySort("latest", event.currentTarget.form)}>Terbaru</button>
            <button className={`sort-option${selectedSort === "oldest" ? " is-selected" : ""}`} type="button" aria-pressed={selectedSort === "oldest"} onClick={(event) => applySort("oldest", event.currentTarget.form)}>Terlama</button>
          </div>
        </details>
        <details className="report-filter">
          <summary aria-label="Buka filter laporan" title="Filter laporan">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"><path d="M3 5h18l-7 8v5l-4 2v-7L3 5z" /></svg>
          </summary>
          <div className="report-filter-panel">
            <label className="field"><span>Laporan</span><select name="type" defaultValue={selectedType}><option value="">Semua laporan</option><option value="LOST">Kehilangan barang</option><option value="FOUND">Menemukan barang</option></select></label>
            <label className="field"><span>Kategori</span><select name="category" defaultValue={selectedCategory}><option value="">Semua kategori</option>{ITEM_CATEGORIES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
            <label className="field"><span>Lokasi</span><select name="location" defaultValue={locationId ?? ""}><option value="">Semua lokasi</option>{locations.map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}</select></label>
            <label className="field"><span>Tanggal kejadian</span><input type="date" name="date" defaultValue={selectedDate} /></label>
            <div className="report-filter-actions"><Link className="text-link" href={action}>Hapus filter</Link><button className="button button-primary button-small" type="submit">Terapkan</button></div>
          </div>
        </details>
      </form>
      {searchOpen ? (
        <div className="search-focus-screen" role="dialog" aria-modal="true" aria-label="Cari laporan">
          <button className="search-back-button" type="button" aria-label="Kembali" onClick={() => setSearchOpen(false)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /><path d="M9 12h12" /></svg>
          </button>
          <form action={action} method="get" className="search-focus-form">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="7" /><path d="m16 16 4 4" /></svg>
            <input autoFocus type="search" name="q" defaultValue={queryText} placeholder="Cari barang atau lokasi..." aria-label="Cari nama barang atau lokasi" />
            {selectedType ? <input type="hidden" name="type" value={selectedType} /> : null}
            {selectedCategory ? <input type="hidden" name="category" value={selectedCategory} /> : null}
            {locationId ? <input type="hidden" name="location" value={locationId} /> : null}
            {selectedDate ? <input type="hidden" name="date" value={selectedDate} /> : null}
            {selectedSort ? <input type="hidden" name="sort" value={selectedSort} /> : null}
          </form>
        </div>
      ) : null}
    </>
  );
}
