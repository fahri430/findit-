"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ActionState, updateProfileAction } from "@/app/actions";
import { STUDY_PROGRAMS } from "@/lib/constants";

interface ProfileFormProps {
  initialFullName: string;
  initialNim: string;
  initialStudyProgram: string;
}

const initialState: ActionState = {};

export function ProfileForm({
  initialFullName,
  initialNim,
  initialStudyProgram,
}: ProfileFormProps) {
  const [state, formAction, pending] = useActionState(
    updateProfileAction,
    initialState
  );
  const hasLegacyProgram =
    Boolean(initialStudyProgram) &&
    !STUDY_PROGRAMS.includes(
      initialStudyProgram as (typeof STUDY_PROGRAMS)[number]
    );

  return (
    <>
      {state.success ? (
        <div className="alert alert-success" role="status">
          {state.success}
        </div>
      ) : null}
      {state.error ? (
        <div className="alert alert-error" role="alert">
          {state.error}
        </div>
      ) : null}
      <form action={formAction} className="stack-form">
        <label className="field">
          <span>Nama lengkap</span>
          <div className="profile-input-with-icon">
            <input
              type="text"
              name="fullName"
              defaultValue={initialFullName}
              maxLength={100}
              required
            />
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 5 4 4M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z" /></svg>
          </div>
        </label>
        <label className="field">
          <span>NIM</span>
          <div className="profile-input-with-icon">
            <input
              type="text"
              name="nim"
              defaultValue={initialNim}
              maxLength={40}
              required
            />
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 5 4 4M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z" /></svg>
          </div>
        </label>
        <label className="field">
          <span>Program studi</span>
          <select
            name="studyProgram"
            defaultValue={initialStudyProgram}
            required
          >
            <option value="" disabled>
              Pilih program studi
            </option>
            {hasLegacyProgram ? (
              <option value={initialStudyProgram}>{initialStudyProgram}</option>
            ) : null}
            {STUDY_PROGRAMS.map((program) => (
              <option key={program} value={program}>
                {program}
              </option>
            ))}
          </select>
        </label>
        <div className="form-actions">
          <Link className="text-link" href="/">
            Batal
          </Link>
          <button
            type="submit"
            className="button button-primary"
            disabled={pending}
          >
            {pending ? "Menyimpan..." : "Simpan profil"}
          </button>
        </div>
      </form>
    </>
  );
}
