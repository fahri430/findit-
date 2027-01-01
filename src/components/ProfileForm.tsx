"use client";

import { useActionState, useEffect, useState } from "react";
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
  const [fullName, setFullName] = useState(initialFullName);
  const [nim, setNim] = useState(initialNim);
  const nameChanged = fullName !== initialFullName;
  const nimChanged = nim !== initialNim;

  useEffect(() => {
    if (!nameChanged && !nimChanged) return;
    const cancelOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Element && event.target.closest(".profile-field-action")) return;
      setFullName(initialFullName);
      setNim(initialNim);
    };
    document.addEventListener("pointerdown", cancelOnOutsideClick);
    return () => document.removeEventListener("pointerdown", cancelOnOutsideClick);
  }, [initialFullName, initialNim, nameChanged, nimChanged]);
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
              value={fullName}
              onChange={(event) => setFullName(event.currentTarget.value)}
              maxLength={100}
              required
              disabled={pending}
            />
            {nameChanged ? (
              <button className="profile-field-action" type="submit" aria-label="Simpan nama lengkap" title="Simpan nama lengkap" disabled={pending}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>
              </button>
            ) : (
              <svg className="profile-pencil-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 5 4 4M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z" /></svg>
            )}
          </div>
        </label>
        <label className="field">
          <span>NIM</span>
          <div className="profile-input-with-icon">
            <input
              type="text"
              name="nim"
              value={nim}
              onChange={(event) => setNim(event.currentTarget.value)}
              maxLength={40}
              required
              disabled={pending}
            />
            {nimChanged ? (
              <button className="profile-field-action" type="submit" aria-label="Simpan NIM" title="Simpan NIM" disabled={pending}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>
              </button>
            ) : (
              <svg className="profile-pencil-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 5 4 4M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z" /></svg>
            )}
          </div>
        </label>
        <label className="field">
          <span>Program studi</span>
          <select
            name="studyProgram"
            defaultValue={initialStudyProgram}
            required
            disabled={pending}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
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
      </form>
    </>
  );
}
