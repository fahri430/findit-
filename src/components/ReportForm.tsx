"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  ActionState,
  createReportAction,
  updateReportAction,
} from "@/app/actions";
import { ITEM_CATEGORIES, ItemCategory, ReportType } from "@/lib/constants";
import { LocationItem } from "@/lib/queries";

interface ReportFormProps {
  locations: LocationItem[];
  editMode?: boolean;
  reportId?: number;
  initialValues?: {
    type: ReportType;
    category: ItemCategory;
    title: string;
    description: string;
    locationId: number;
    occurredAt: string;
    currentImagePath: string | null;
  };
}

const initialState: ActionState = {};

export function ReportForm({
  locations,
  editMode = false,
  reportId,
  initialValues,
}: ReportFormProps) {
  const boundAction =
    editMode && reportId
      ? updateReportAction.bind(null, reportId)
      : createReportAction;

  const [state, formAction, pending] = useActionState(boundAction, initialState);

  return (
    <>
      {state.error ? (
        <div className="alert alert-error" role="alert">
          {state.error}
        </div>
      ) : null}
      <form action={formAction} className="stack-form">
        <div className="form-row">
          <label className="field">
            <span>Jenis laporan</span>
            <select
              name="type"
              defaultValue={initialValues?.type ?? ""}
              required
            >
              <option value="" disabled>
                Pilih jenis laporan
              </option>
              <option value="LOST">Saya kehilangan barang</option>
              <option value="FOUND">Saya menemukan barang</option>
            </select>
          </label>
          <label className="field">
            <span>Kategori barang</span>
            <select
              name="category"
              defaultValue={initialValues?.category ?? ""}
              required
            >
              <option value="" disabled>
                Pilih kategori
              </option>
              {ITEM_CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="field">
          <span>Nama barang</span>
          <input
            type="text"
            name="title"
            defaultValue={initialValues?.title ?? ""}
            placeholder="Contoh: Tumbler biru"
            maxLength={120}
            required
          />
        </label>

        <label className="field">
          <span>Ceritakan detailnya</span>
          <textarea
            name="description"
            rows={5}
            maxLength={3000}
            defaultValue={initialValues?.description ?? ""}
            placeholder="Warna, merek, kondisi, atau ciri yang membantu..."
            required
          />
        </label>

        <label className="field">
          <span>
            Gambar barang{" "}
            <small>(opsional; JPG, PNG, GIF; maksimal 5 MB)</small>
          </span>
          <input
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/gif"
          />
        </label>

        {initialValues?.currentImagePath ? (
          <img
            className="report-upload-preview"
            src={initialValues.currentImagePath}
            alt="Gambar laporan saat ini"
          />
        ) : null}

        <div className="form-row">
          <label className="field">
            <span>Lokasi</span>
            <select
              name="locationId"
              defaultValue={
                initialValues?.locationId ? String(initialValues.locationId) : ""
              }
              required
            >
              <option value="" disabled>
                Pilih area kampus
              </option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Waktu kejadian</span>
            <input
              type="datetime-local"
              name="occurredAt"
              defaultValue={initialValues?.occurredAt ?? ""}
              required
            />
          </label>
        </div>

        <div className="form-actions">
          <Link className="text-link" href="/reports">
            Batal
          </Link>
          <button
            type="submit"
            className="button button-primary"
            disabled={pending}
          >
            {pending ? "Menyimpan..." : "Publikasikan laporan"}{" "}
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </form>
    </>
  );
}
