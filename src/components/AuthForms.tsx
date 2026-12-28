"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ActionState, loginAction, registerAction } from "@/app/actions";

const initialState: ActionState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <>
      {state.error ? (
        <div className="alert alert-error" role="alert">
          {state.error}
        </div>
      ) : null}
      <form action={formAction} className="stack-form">
        <label className="field">
          <span>Email atau username</span>
          <input
            type="text"
            name="email"
            autoComplete="username"
            placeholder="nama@kampus.ac.id atau admin"
            required
            autoFocus
          />
        </label>
        <label className="field">
          <span>Kata sandi</span>
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="Masukkan kata sandi"
            required
          />
        </label>
        <button
          type="submit"
          className="button button-primary button-full"
          disabled={pending}
        >
          {pending ? "Memproses..." : "Masuk"}{" "}
          <span aria-hidden="true">→</span>
        </button>
      </form>
      <p className="auth-switch">
        Belum punya akun? <Link href="/register">Daftar gratis</Link>
      </p>
    </>
  );
}

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(
    registerAction,
    initialState
  );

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
            autoComplete="name"
            maxLength={100}
            placeholder="Nama yang dikenal di kampus"
            required
          />
        </label>
        <label className="field">
          <span>Email</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            maxLength={180}
            placeholder="nama@kampus.ac.id"
            required
          />
        </label>
        <label className="field">
          <span>Kata sandi</span>
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            placeholder="Minimal 8 karakter"
            required
          />
        </label>
        <button
          type="submit"
          className="button button-primary button-full"
          disabled={pending}
        >
          {pending ? "Mendaftarkan..." : "Buat akun"}{" "}
          <span aria-hidden="true">→</span>
        </button>
      </form>
      <p className="auth-switch">
        Sudah punya akun? <Link href="/login">Masuk</Link>
      </p>
    </>
  );
}
