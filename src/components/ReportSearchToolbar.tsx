"use client";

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
  selectedSort?: "latest" | "oldest";
  locations: LocationItem[];
}

export function ReportSearchToolbar({
  action = "/reports",
  queryText = "",
  selectedType = "",
  selectedCategory = "",
  locationId,
  selectedDate = "",
  selectedSort = "latest",
  locations,
}: ReportSearchToolbarProps) {
  return (
    <form className="search-toolbar" action={action} method="get">
      <label className="search-panel">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m16 16 4 4" /></svg>
        <input type="search" name="q" defaultValue={queryText} placeholder="Cari nama barang atau lokasi..." aria-label="Cari nama barang atau lokasi" />
      </label>
      <details className="report-sort">
        <summary aria-label="Urutkan laporan" title="Urutkan laporan">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M7 19V5m0 0L3.5 8.5M7 5l3.5 3.5M17 5v14m0 0 3.5-3.5M17 19l-3.5-3.5" /></svg>
        </summary>
        <div className="report-sort-panel">
          <strong>Urutkan laporan</strong>
          <label>
            <input
              type="radio"
              name="sort"
              value="latest"
              defaultChecked={selectedSort === "latest"}
              onClick={(event) => {
                const radio = event.currentTarget;
                if (selectedSort === radio.value) {
                  radio.checked = false;
                  radio.form?.requestSubmit();
                }
              }}
              onChange={(event) => {
                if (selectedSort !== event.currentTarget.value) {
                  event.currentTarget.form?.requestSubmit();
                }
              }}
            />
            Terbaru
          </label>
          <label>
            <input
              type="radio"
              name="sort"
              value="oldest"
              defaultChecked={selectedSort === "oldest"}
              onClick={(event) => {
                const radio = event.currentTarget;
                if (selectedSort === radio.value) {
                  radio.checked = false;
                  radio.form?.requestSubmit();
                }
              }}
              onChange={(event) => {
                if (selectedSort !== event.currentTarget.value) {
                  event.currentTarget.form?.requestSubmit();
                }
              }}
            />
            Terlama
          </label>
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
  );
}
