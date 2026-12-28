"use client";

import { useActionState, useRef } from "react";
import {
  ActionState,
  addCommentAction,
  createClaimAction,
  deleteCommentAction,
  editCommentAction,
} from "@/app/actions";

const initialState: ActionState = {};

export function AddCommentForm({ reportId }: { reportId: number }) {
  const formRef = useRef<HTMLFormElement>(null);
  const bound = async (prev: ActionState, fd: FormData) => {
    const res = await addCommentAction(reportId, prev, fd);
    if (res.success) {
      formRef.current?.reset();
    }
    return res;
  };
  const [state, formAction, pending] = useActionState(bound, initialState);

  return (
    <form ref={formRef} action={formAction} className="stack-form comment-form">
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
      <label className="field">
        <span>Tulis komentar</span>
        <textarea
          name="message"
          rows={3}
          maxLength={1200}
          placeholder="Tambahkan informasi yang membantu..."
        />
      </label>
      <label className="field">
        <span>Gambar (opsional, JPG/PNG/GIF maks. 5 MB)</span>
        <input
          type="file"
          name="image"
          accept="image/jpeg,image/png,image/gif"
        />
      </label>
      <button className="button button-primary" type="submit" disabled={pending}>
        {pending ? "Mengirim..." : "Kirim komentar"}
      </button>
    </form>
  );
}

export function CommentManage({
  commentId,
  reportId,
  initialMessage,
}: {
  commentId: number;
  reportId: number;
  initialMessage: string | null;
}) {
  const boundEdit = editCommentAction.bind(null, commentId, reportId);
  const boundDelete = deleteCommentAction.bind(null, commentId, reportId);
  const [state, formAction, pending] = useActionState(boundEdit, initialState);

  return (
    <details className="comment-manage">
      <summary>Kelola komentar</summary>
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
          <span>Teks komentar</span>
          <textarea
            name="message"
            rows={3}
            maxLength={1200}
            defaultValue={initialMessage ?? ""}
          />
        </label>
        <label className="field">
          <span>Ganti/tambah gambar (JPG, PNG, GIF; maks. 5 MB)</span>
          <input
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/gif"
          />
        </label>
        <button
          className="button button-outline button-small"
          type="submit"
          disabled={pending}
        >
          {pending ? "Menyimpan..." : "Simpan perubahan"}
        </button>
      </form>
      <form action={boundDelete} className="comment-delete-form">
        <button className="button button-danger button-small" type="submit">
          Hapus komentar
        </button>
      </form>
    </details>
  );
}

export function ClaimSubmitForm({ reportId }: { reportId: number }) {
  const bound = createClaimAction.bind(null, reportId);
  const [state, formAction, pending] = useActionState(bound, initialState);

  return (
    <form action={formAction} className="stack-form">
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
      <label className="field">
        <span>Bukti kepemilikan</span>
        <textarea
          name="message"
          rows={4}
          maxLength={1200}
          placeholder="Contoh: Ada gantungan kecil berbentuk..."
          required
        />
      </label>
      <button
        className="button button-primary button-full"
        type="submit"
        disabled={pending}
      >
        {pending ? "Mengirim..." : "Kirim klaim"}{" "}
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
