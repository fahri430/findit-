"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  ActionState,
  adminCreateUserAction,
  adminUpdateUserAction,
} from "@/app/actions";
import { STUDY_PROGRAMS, UserRole } from "@/lib/constants";

interface AdminUserFormProps {
  editMode?: boolean;
  userId?: number;
  initialValues?: {
    fullName: string;
    email: string;
    nim: string;
    studyProgram: string;
    role: UserRole;
  };
}

const initialState: ActionState = {};

export function AdminUserForm({
  editMode = false,
  userId,
  initialValues,
}: AdminUserFormProps) {
  const boundAction =
    editMode && userId
      ? adminUpdateUserAction.bind(null, userId)
      : adminCreateUserAction;
  const [state, formAction, pending] = useActionState(boundAction, initialState);

  const initProgram = initialValues?.studyProgram ?? "";
  const hasLegacyProgram =
    Boolean(initProgram) &&
    !STUDY_PROGRAMS.includes(initProgram as (typeof STUDY_PROGRAMS)[number]);

  return (
    <>
      {state.error ? (
        <div className="alert alert-error" role="alert">
          {state.error}
        </div>
      ) : null}
      <form action={formAction} className="stack-form">
        <label className="field">
          <span>Nama lengkap</span>
          <input
            type="text"
            name="fullName"
            defaultValue={initialValues?.fullName ?? ""}
            maxLength={100}
            required
          />
        </label>
        <label className="field">
          <span>Email</span>
          <input
            type="email"
            name="email"
            defaultValue={initialValues?.email ?? ""}
            maxLength={180}
            required
          />
        </label>
        <div className="form-row">
          <label className="field">
            <span>NIM</span>
            <input
              type="text"
              name="nim"
              defaultValue={initialValues?.nim ?? ""}
              maxLength={40}
              required
            />
          </label>
          <label className="field">
            <span>Program studi</span>
            <select name="studyProgram" defaultValue={initProgram} required>
              <option value="" disabled>
                Pilih program studi
              </option>
              {hasLegacyProgram ? (
                <option value={initProgram}>{initProgram}</option>
              ) : null}
              {STUDY_PROGRAMS.map((program) => (
                <option key={program} value={program}>
                  {program}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="field">
          <span>{editMode ? "Kata sandi baru (opsional)" : "Kata sandi"}</span>
          <input
            type="password"
            name="password"
            minLength={8}
            maxLength={72}
            required={!editMode}
          />
        </label>
        <label className="field">
          <span>Role</span>
          <select
            name="role"
            defaultValue={initialValues?.role ?? "USER"}
            required
          >
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </label>
        <div className="form-actions">
          <Link className="text-link" href="/admin#pengguna">
            Batal
          </Link>
          <button
            type="submit"
            className="button button-primary"
            disabled={pending}
          >
            {pending ? "Menyimpan..." : "Simpan pengguna"}
          </button>
        </div>
      </form>
    </>
  );
}
