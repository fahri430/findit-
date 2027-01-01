"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  authenticateUser,
  createSession,
  destroySession,
  hashPassword,
  requireAdmin,
  requireUser,
} from "@/lib/auth";
import {
  ClaimStatus,
  ItemCategory,
  ReportType,
  UserRole,
} from "@/lib/constants";
import { query, withTransaction } from "@/lib/db";
import { deleteReportCascade, notifyPossibleMatches } from "@/lib/queries";
import { deleteImage, storeImage } from "@/lib/storage";

export interface ActionState {
  error?: string;
  success?: string;
}

const VALID_CATEGORIES = new Set<ItemCategory>([
  "ELECTRONICS",
  "ID_CARDS",
  "KEYS",
  "BAGS",
  "CLOTHING",
  "BOOKS",
  "ACCESSORIES",
  "OTHER",
]);

export async function loginAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");

  const user = await authenticateUser(email, password);
  if (!user) {
    return { error: "Email atau kata sandi tidak cocok." };
  }

  await createSession(user.id);
  redirect("/reports");
}

export async function registerAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const fullName = String(formData.get("fullName") || "").trim();
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") || "");

  if (!fullName || fullName.length > 100) {
    return { error: "Nama lengkap wajib diisi (maksimal 100 karakter)." };
  }
  if (!email || !email.includes("@") || email.length > 180) {
    return { error: "Email tidak valid." };
  }
  if (password.length < 8 || password.length > 72) {
    return { error: "Kata sandi harus 8 hingga 72 karakter." };
  }

  try {
    const existing = await query<{ id: number }>(
      `SELECT id FROM app_users WHERE LOWER(email) = $1`,
      [email]
    );
    if (existing.rows.length > 0) {
      return { error: "Email tersebut sudah terdaftar." };
    }

    const passwordHash = await hashPassword(password);
    await query(
      `INSERT INTO app_users (full_name, email, password, role, created_at)
       VALUES ($1, $2, $3, 'USER', NOW())`,
      [fullName, email, passwordHash]
    );
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal mendaftarkan akun.",
    };
  }

  redirect("/login?registered=1");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/login?logout=1");
}

export async function updateProfileAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const fullName = String(formData.get("fullName") || "").trim();
  const nim = String(formData.get("nim") || "").trim();
  const studyProgram = String(formData.get("studyProgram") || "").trim();

  if (!fullName || fullName.length > 100) {
    return { error: "Nama lengkap wajib diisi (maksimal 100 karakter)." };
  }
  if (!nim || nim.length > 40) {
    return { error: "NIM wajib diisi (maksimal 40 karakter)." };
  }
  if (!studyProgram || studyProgram.length > 120) {
    return { error: "Program studi wajib dipilih." };
  }

  try {
    const duplicate = await query<{ id: number }>(
      `SELECT id FROM app_users WHERE LOWER(nim) = LOWER($1) AND id <> $2`,
      [nim, user.id]
    );
    if (duplicate.rows.length > 0) {
      return { error: "NIM tersebut sudah digunakan akun lain." };
    }

    await query(
      `UPDATE app_users
       SET full_name = $1, nim = $2, study_program = $3
       WHERE id = $4`,
      [fullName, nim, studyProgram, user.id]
    );

    revalidatePath("/profile");
    revalidatePath("/reports");
    return { success: "Profil berhasil diperbarui." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal memperbarui profil.",
    };
  }
}

export async function toggleSavedReportAction(reportId: number): Promise<void> {
  const user = await requireUser();
  const report = await query<{ id: string | number }>(
    `SELECT id FROM item_reports WHERE id = $1`,
    [reportId]
  );
  if (report.rows.length === 0) {
    redirect(`/reports?error=${encodeURIComponent("Laporan tidak ditemukan.")}`);
  }

  const removed = await query<{ report_id: string | number }>(
    `DELETE FROM saved_reports WHERE user_id = $1 AND report_id = $2 RETURNING report_id`,
    [user.id, reportId]
  );
  if (removed.rows.length === 0) {
    await query(
      `INSERT INTO saved_reports (user_id, report_id) VALUES ($1, $2)
       ON CONFLICT (user_id, report_id) DO NOTHING`,
      [user.id, reportId]
    );
  }

  revalidatePath("/");
  revalidatePath("/reports");
  revalidatePath("/my-reports");
  revalidatePath("/profile");
}

export async function createReportAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const type = String(formData.get("type") || "") as ReportType;
  const category = String(formData.get("category") || "") as ItemCategory;
  const locationId = Number(formData.get("locationId"));
  const occurredAtRaw = String(formData.get("occurredAt") || "");
  const image = formData.get("image") as File | null;

  if (!title || title.length > 120) {
    return { error: "Nama barang wajib diisi (maksimal 120 karakter)." };
  }
  if (!description || description.length > 3000) {
    return { error: "Detail laporan wajib diisi (maksimal 3.000 karakter)." };
  }
  if (type !== "LOST" && type !== "FOUND") {
    return { error: "Jenis laporan tidak valid." };
  }
  if (!VALID_CATEGORIES.has(category)) {
    return { error: "Kategori barang tidak valid." };
  }
  if (!Number.isInteger(locationId) || locationId <= 0) {
    return { error: "Lokasi kampus wajib dipilih." };
  }
  const occurredAt = new Date(occurredAtRaw);
  if (!occurredAtRaw || Number.isNaN(occurredAt.getTime())) {
    return { error: "Waktu kejadian tidak valid." };
  }

  let createdId: number;
  try {
    const locCheck = await query<{ id: number }>(
      `SELECT id FROM campus_locations WHERE id = $1`,
      [locationId]
    );
    if (locCheck.rows.length === 0) {
      return { error: "Lokasi kampus tidak ditemukan." };
    }

    const imagePath = await storeImage(image);
    const insertRes = await query<{ id: string | number }>(
      `INSERT INTO item_reports
         (title, description, image_path, type, category, status, location_id, owner_id, occurred_at, created_at)
       VALUES ($1, $2, $3, $4, $5, 'OPEN', $6, $7, $8, NOW())
       RETURNING id`,
      [title, description, imagePath, type, category, locationId, user.id, occurredAt]
    );
    createdId = Number(insertRes.rows[0].id);

    if (type === "FOUND") {
      await notifyPossibleMatches(createdId, title, category, user.id);
    }
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Laporan tidak dapat disimpan.",
    };
  }

  revalidatePath("/");
  revalidatePath("/reports");
  revalidatePath("/my-reports");
  revalidatePath("/notifications");
  redirect(`/reports/${createdId}?success=${encodeURIComponent("Laporan berhasil dipublikasikan.")}`);
}

export async function updateReportAction(
  reportId: number,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const type = String(formData.get("type") || "") as ReportType;
  const category = String(formData.get("category") || "") as ItemCategory;
  const locationId = Number(formData.get("locationId"));
  const occurredAtRaw = String(formData.get("occurredAt") || "");
  const image = formData.get("image") as File | null;

  if (!title || title.length > 120) {
    return { error: "Nama barang wajib diisi (maksimal 120 karakter)." };
  }
  if (!description || description.length > 3000) {
    return { error: "Detail laporan wajib diisi (maksimal 3.000 karakter)." };
  }
  if (type !== "LOST" && type !== "FOUND") {
    return { error: "Jenis laporan tidak valid." };
  }
  if (!VALID_CATEGORIES.has(category)) {
    return { error: "Kategori barang tidak valid." };
  }
  if (!Number.isInteger(locationId) || locationId <= 0) {
    return { error: "Lokasi kampus wajib dipilih." };
  }
  const occurredAt = new Date(occurredAtRaw);
  if (!occurredAtRaw || Number.isNaN(occurredAt.getTime())) {
    return { error: "Waktu kejadian tidak valid." };
  }

  try {
    const existingRes = await query<{
      owner_id: string | number;
      image_path: string | null;
    }>(`SELECT owner_id, image_path FROM item_reports WHERE id = $1`, [
      reportId,
    ]);
    if (existingRes.rows.length === 0) {
      return { error: "Laporan tidak ditemukan." };
    }
    const existing = existingRes.rows[0];
    if (user.role !== "ADMIN" && Number(existing.owner_id) !== user.id) {
      return {
        error: "Hanya pemilik laporan atau admin yang dapat mengubah laporan ini.",
      };
    }

    const locCheck = await query<{ id: number }>(
      `SELECT id FROM campus_locations WHERE id = $1`,
      [locationId]
    );
    if (locCheck.rows.length === 0) {
      return { error: "Lokasi kampus tidak ditemukan." };
    }

    const newImagePath = await storeImage(image);
    const finalImagePath = newImagePath ?? existing.image_path;

    await query(
      `UPDATE item_reports
       SET title = $1, description = $2, type = $3, category = $4,
           location_id = $5, occurred_at = $6, image_path = $7
       WHERE id = $8`,
      [
        title,
        description,
        type,
        category,
        locationId,
        occurredAt,
        finalImagePath,
        reportId,
      ]
    );

    if (newImagePath && existing.image_path) {
      await deleteImage(existing.image_path);
    }
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal memperbarui laporan.",
    };
  }

  revalidatePath("/");
  revalidatePath("/reports");
  revalidatePath("/my-reports");
  revalidatePath(`/reports/${reportId}`);
  redirect(`/reports/${reportId}?success=${encodeURIComponent("Laporan berhasil diperbarui.")}`);
}

export async function deleteReportAction(reportId: number): Promise<void> {
  const user = await requireUser();
  const existingRes = await query<{ owner_id: string | number }>(
    `SELECT owner_id FROM item_reports WHERE id = $1`,
    [reportId]
  );
  if (existingRes.rows.length === 0) {
    redirect(`/reports?error=${encodeURIComponent("Laporan tidak ditemukan.")}`);
  }
  if (
    user.role !== "ADMIN" &&
    Number(existingRes.rows[0].owner_id) !== user.id
  ) {
    redirect(
      `/reports/${reportId}?error=${encodeURIComponent("Hanya pemilik laporan atau admin yang dapat mengubah laporan ini.")}`
    );
  }

  await deleteReportCascade(reportId);
  revalidatePath("/");
  revalidatePath("/reports");
  revalidatePath("/my-reports");
  revalidatePath("/admin");
  redirect(`/my-reports?success=${encodeURIComponent("Laporan berhasil dihapus.")}`);
}

export async function addCommentAction(
  reportId: number,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const rawMessage = String(formData.get("message") || "").trim();
  const image = formData.get("image") as File | null;

  if (rawMessage.length > 1200) {
    return { error: "Komentar maksimal 1.200 karakter." };
  }
  if (!rawMessage && (!image || image.size === 0)) {
    return { error: "Isi komentar atau lampirkan gambar." };
  }

  try {
    const reportCheck = await query<{ id: number }>(
      `SELECT id FROM item_reports WHERE id = $1`,
      [reportId]
    );
    if (reportCheck.rows.length === 0) {
      return { error: "Laporan tidak ditemukan." };
    }

    const imagePath = await storeImage(image);
    await query(
      `INSERT INTO report_comments (report_id, author_id, message, image_path, created_at)
       VALUES ($1, $2, $3, $4, NOW())`,
      [reportId, user.id, rawMessage || null, imagePath]
    );

    revalidatePath(`/reports/${reportId}`);
    return { success: "Komentar berhasil ditambahkan." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal menambahkan komentar.",
    };
  }
}

export async function editCommentAction(
  commentId: number,
  reportId: number,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const rawMessage = String(formData.get("message") || "").trim();
  const image = formData.get("image") as File | null;

  if (rawMessage.length > 1200) {
    return { error: "Komentar maksimal 1.200 karakter." };
  }

  try {
    const res = await query<{
      author_id: string | number;
      image_path: string | null;
    }>(`SELECT author_id, image_path FROM report_comments WHERE id = $1`, [
      commentId,
    ]);
    if (res.rows.length === 0) {
      return { error: "Komentar tidak ditemukan." };
    }
    const existing = res.rows[0];
    if (user.role !== "ADMIN" && Number(existing.author_id) !== user.id) {
      return {
        error: "Hanya pembuat komentar atau admin yang dapat mengubahnya.",
      };
    }

    const hasNewImage = Boolean(image && image.size > 0);
    if (!rawMessage && !hasNewImage && !existing.image_path) {
      return { error: "Isi komentar atau lampirkan gambar." };
    }

    const newImagePath = hasNewImage ? await storeImage(image) : null;
    const finalImagePath = newImagePath ?? existing.image_path;

    await query(
      `UPDATE report_comments SET message = $1, image_path = $2 WHERE id = $3`,
      [rawMessage || null, finalImagePath, commentId]
    );

    if (newImagePath && existing.image_path) {
      await deleteImage(existing.image_path);
    }

    revalidatePath(`/reports/${reportId}`);
    return { success: "Komentar berhasil diperbarui." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal memperbarui komentar.",
    };
  }
}

export async function deleteCommentAction(
  commentId: number,
  reportId: number
): Promise<void> {
  const user = await requireUser();
  const res = await query<{
    author_id: string | number;
    image_path: string | null;
  }>(`SELECT author_id, image_path FROM report_comments WHERE id = $1`, [
    commentId,
  ]);
  if (res.rows.length === 0) {
    redirect(`/reports/${reportId}#komentar`);
  }
  const existing = res.rows[0];
  if (user.role !== "ADMIN" && Number(existing.author_id) !== user.id) {
    redirect(
      `/reports/${reportId}?error=${encodeURIComponent("Hanya pembuat komentar atau admin yang dapat mengubahnya.")}#komentar`
    );
  }

  await query(`DELETE FROM report_comments WHERE id = $1`, [commentId]);
  if (existing.image_path) {
    await deleteImage(existing.image_path);
  }

  revalidatePath(`/reports/${reportId}`);
  redirect(
    `/reports/${reportId}?success=${encodeURIComponent("Komentar berhasil dihapus.")}#komentar`
  );
}

export async function createClaimAction(
  reportId: number,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const message = String(formData.get("message") || "").trim();

  if (!message || message.length > 1200) {
    return {
      error: "Pesan klaim wajib diisi (maksimal 1.200 karakter).",
    };
  }

  try {
    const reportRes = await query<{
      type: string;
      status: string;
      owner_id: string | number;
    }>(`SELECT type, status, owner_id FROM item_reports WHERE id = $1`, [
      reportId,
    ]);
    if (reportRes.rows.length === 0) {
      return { error: "Laporan tidak ditemukan." };
    }
    const report = reportRes.rows[0];
    if (report.type !== "FOUND" || report.status !== "OPEN") {
      return { error: "Barang ini tidak tersedia untuk diklaim." };
    }
    if (Number(report.owner_id) === user.id) {
      return { error: "Kamu tidak dapat mengklaim laporan milikmu sendiri." };
    }

    const dup = await query<{ id: number }>(
      `SELECT id FROM item_claims WHERE report_id = $1 AND claimant_id = $2`,
      [reportId, user.id]
    );
    if (dup.rows.length > 0) {
      return { error: "Kamu sudah mengirim klaim untuk barang ini." };
    }

    await query(
      `INSERT INTO item_claims (report_id, claimant_id, message, status, created_at)
       VALUES ($1, $2, $3, 'PENDING', NOW())`,
      [reportId, user.id, message]
    );

    revalidatePath(`/reports/${reportId}`);
    revalidatePath("/claims");
    return {
      success: "Klaim terkirim. Pantau statusnya di halaman klaim.",
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal mengirim klaim.",
    };
  }
}

export async function decideClaimAction(
  claimId: number,
  decision: ClaimStatus,
  redirectTo: string
): Promise<void> {
  const user = await requireUser();
  if (decision !== "ACCEPTED" && decision !== "REJECTED") {
    redirect(
      `${redirectTo}?error=${encodeURIComponent("Pilihan keputusan klaim tidak valid.")}`
    );
  }

  let errorMsg: string | null = null;
  let reportIdForRevalidate = 0;

  try {
    await withTransaction(async (client) => {
      const claimRes = await client.query<{
        id: string | number;
        report_id: string | number;
        status: string;
        owner_id: string | number;
      }>(
        `SELECT c.id, c.report_id, c.status, r.owner_id
         FROM item_claims c
         JOIN item_reports r ON r.id = c.report_id
         WHERE c.id = $1`,
        [claimId]
      );
      if (claimRes.rows.length === 0) {
        throw new Error("Klaim tidak ditemukan.");
      }
      const claim = claimRes.rows[0];
      reportIdForRevalidate = Number(claim.report_id);

      if (Number(claim.owner_id) !== user.id) {
        throw new Error("Hanya pelapor yang dapat memutuskan klaim ini.");
      }

      const reportRes = await client.query<{ status: string }>(
        `SELECT status FROM item_reports WHERE id = $1 FOR UPDATE`,
        [reportIdForRevalidate]
      );
      if (
        reportRes.rows.length === 0 ||
        claim.status !== "PENDING" ||
        reportRes.rows[0].status !== "OPEN"
      ) {
        throw new Error("Klaim ini sudah diproses.");
      }

      await client.query(`UPDATE item_claims SET status = $1 WHERE id = $2`, [
        decision,
        claimId,
      ]);

      if (decision === "ACCEPTED") {
        await client.query(
          `UPDATE item_reports SET status = 'CLAIMED' WHERE id = $1`,
          [reportIdForRevalidate]
        );
        await client.query(
          `UPDATE item_claims
           SET status = 'REJECTED'
           WHERE report_id = $1 AND status = 'PENDING' AND id <> $2`,
          [reportIdForRevalidate, claimId]
        );
      }
    });
  } catch (err) {
    errorMsg =
      err instanceof Error ? err.message : "Gagal memproses keputusan klaim.";
  }

  revalidatePath("/claims");
  if (reportIdForRevalidate > 0) {
    revalidatePath(`/reports/${reportIdForRevalidate}`);
  }

  if (errorMsg) {
    redirect(`${redirectTo}?error=${encodeURIComponent(errorMsg)}`);
  }

  const msg = decision === "ACCEPTED" ? "Klaim disetujui." : "Klaim ditolak.";
  redirect(`${redirectTo}?success=${encodeURIComponent(msg)}`);
}

export async function markReturnedAction(reportId: number): Promise<void> {
  const user = await requireUser();
  const res = await query<{ owner_id: string | number; status: string }>(
    `SELECT owner_id, status FROM item_reports WHERE id = $1`,
    [reportId]
  );
  if (res.rows.length === 0) {
    redirect(`/reports?error=${encodeURIComponent("Laporan tidak ditemukan.")}`);
  }
  if (Number(res.rows[0].owner_id) !== user.id) {
    redirect(
      `/reports/${reportId}?error=${encodeURIComponent("Hanya pelapor yang dapat memperbarui status barang.")}`
    );
  }
  if (res.rows[0].status !== "CLAIMED") {
    redirect(
      `/reports/${reportId}?error=${encodeURIComponent("Setujui klaim terlebih dahulu sebelum menandai barang dikembalikan.")}`
    );
  }

  await query(`UPDATE item_reports SET status = 'RETURNED' WHERE id = $1`, [
    reportId,
  ]);

  revalidatePath("/");
  revalidatePath("/reports");
  revalidatePath(`/reports/${reportId}`);
  redirect(
    `/reports/${reportId}?success=${encodeURIComponent("Barang ditandai sudah dikembalikan.")}`
  );
}

export async function markNotificationReadAction(
  notificationId: number
): Promise<void> {
  const user = await requireUser();
  const res = await query<{
    recipient_id: string | number;
    report_id: string | number;
  }>(
    `SELECT recipient_id, report_id FROM app_notifications WHERE id = $1`,
    [notificationId]
  );
  if (res.rows.length === 0) {
    redirect(
      `/notifications?error=${encodeURIComponent("Notifikasi tidak ditemukan.")}`
    );
  }
  const notif = res.rows[0];
  if (Number(notif.recipient_id) !== user.id) {
    redirect(
      `/notifications?error=${encodeURIComponent("Notifikasi ini bukan milik akunmu.")}`
    );
  }

  await query(`UPDATE app_notifications SET is_read = TRUE WHERE id = $1`, [
    notificationId,
  ]);
  revalidatePath("/notifications");
  redirect(`/reports/${Number(notif.report_id)}`);
}

export async function adminCreateUserAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const fullName = String(formData.get("fullName") || "").trim();
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  const nim = String(formData.get("nim") || "").trim();
  const studyProgram = String(formData.get("studyProgram") || "").trim();
  const password = String(formData.get("password") || "");
  const role = String(formData.get("role") || "USER") as UserRole;

  if (!fullName || fullName.length > 100) {
    return { error: "Nama lengkap wajib diisi (maksimal 100 karakter)." };
  }
  if (!email || !email.includes("@") || email.length > 180) {
    return { error: "Email tidak valid." };
  }
  if (!nim || nim.length > 40) {
    return { error: "NIM wajib diisi (maksimal 40 karakter)." };
  }
  if (!studyProgram || studyProgram.length > 120) {
    return { error: "Program studi wajib diisi." };
  }
  if (password.length < 8 || password.length > 72) {
    return { error: "Kata sandi harus memiliki minimal 8 karakter." };
  }
  if (role !== "USER" && role !== "ADMIN") {
    return { error: "Role tidak valid." };
  }

  try {
    const emailDup = await query<{ id: number }>(
      `SELECT id FROM app_users WHERE LOWER(email) = $1`,
      [email]
    );
    if (emailDup.rows.length > 0) {
      return { error: "Email tersebut sudah terdaftar." };
    }
    const nimDup = await query<{ id: number }>(
      `SELECT id FROM app_users WHERE LOWER(nim) = LOWER($1)`,
      [nim]
    );
    if (nimDup.rows.length > 0) {
      return { error: "NIM tersebut sudah digunakan akun lain." };
    }

    const passwordHash = await hashPassword(password);
    await query(
      `INSERT INTO app_users (full_name, nim, study_program, email, password, role, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
      [fullName, nim, studyProgram, email, passwordHash, role]
    );
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal menambah pengguna.",
    };
  }

  revalidatePath("/admin");
  redirect(
    `/admin?success=${encodeURIComponent("Pengguna berhasil ditambahkan.")}#pengguna`
  );
}

export async function adminUpdateUserAction(
  userId: number,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const admin = await requireAdmin();
  if (userId === admin.id) {
    return {
      error:
        "Gunakan halaman profil untuk mengubah data admin yang sedang digunakan.",
    };
  }

  const fullName = String(formData.get("fullName") || "").trim();
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  const nim = String(formData.get("nim") || "").trim();
  const studyProgram = String(formData.get("studyProgram") || "").trim();
  const password = String(formData.get("password") || "");
  const role = String(formData.get("role") || "USER") as UserRole;

  if (!fullName || fullName.length > 100) {
    return { error: "Nama lengkap wajib diisi (maksimal 100 karakter)." };
  }
  if (!email || !email.includes("@") || email.length > 180) {
    return { error: "Email tidak valid." };
  }
  if (!nim || nim.length > 40) {
    return { error: "NIM wajib diisi (maksimal 40 karakter)." };
  }
  if (!studyProgram || studyProgram.length > 120) {
    return { error: "Program studi wajib diisi." };
  }
  if (password && (password.length < 8 || password.length > 72)) {
    return { error: "Kata sandi harus memiliki minimal 8 karakter." };
  }
  if (role !== "USER" && role !== "ADMIN") {
    return { error: "Role tidak valid." };
  }

  try {
    const targetRes = await query<{ role: string }>(
      `SELECT role FROM app_users WHERE id = $1`,
      [userId]
    );
    if (targetRes.rows.length === 0) {
      return { error: "Pengguna tidak ditemukan." };
    }

    if (targetRes.rows[0].role === "ADMIN" && role !== "ADMIN") {
      const adminCountRes = await query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM app_users WHERE role = 'ADMIN'`
      );
      if (Number(adminCountRes.rows[0]?.count ?? 0) <= 1) {
        return { error: "Setidaknya satu admin harus tetap ada." };
      }
    }

    const emailDup = await query<{ id: number }>(
      `SELECT id FROM app_users WHERE LOWER(email) = $1 AND id <> $2`,
      [email, userId]
    );
    if (emailDup.rows.length > 0) {
      return { error: "Email tersebut sudah digunakan akun lain." };
    }

    const nimDup = await query<{ id: number }>(
      `SELECT id FROM app_users WHERE LOWER(nim) = LOWER($1) AND id <> $2`,
      [nim, userId]
    );
    if (nimDup.rows.length > 0) {
      return { error: "NIM tersebut sudah digunakan akun lain." };
    }

    if (password) {
      const passwordHash = await hashPassword(password);
      await query(
        `UPDATE app_users
         SET full_name = $1, nim = $2, study_program = $3, email = $4, role = $5, password = $6
         WHERE id = $7`,
        [fullName, nim, studyProgram, email, role, passwordHash, userId]
      );
    } else {
      await query(
        `UPDATE app_users
         SET full_name = $1, nim = $2, study_program = $3, email = $4, role = $5
         WHERE id = $6`,
        [fullName, nim, studyProgram, email, role, userId]
      );
    }
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Gagal memperbarui pengguna.",
    };
  }

  revalidatePath("/admin");
  redirect(
    `/admin?success=${encodeURIComponent("Data pengguna berhasil diperbarui.")}#pengguna`
  );
}

export async function adminDeleteUserAction(userId: number): Promise<void> {
  const admin = await requireAdmin();
  if (userId === admin.id) {
    redirect(
      `/admin?error=${encodeURIComponent("Akun admin yang sedang digunakan tidak dapat dihapus.")}#pengguna`
    );
  }

  let errorMsg: string | null = null;
  const imagesToDelete: string[] = [];

  try {
    const targetRes = await query<{ role: string }>(
      `SELECT role FROM app_users WHERE id = $1`,
      [userId]
    );
    if (targetRes.rows.length === 0) {
      throw new Error("Pengguna tidak ditemukan.");
    }
    if (targetRes.rows[0].role === "ADMIN") {
      const adminCountRes = await query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM app_users WHERE role = 'ADMIN'`
      );
      if (Number(adminCountRes.rows[0]?.count ?? 0) <= 1) {
        throw new Error("Setidaknya satu admin harus tetap ada.");
      }
    }

    const userReportsRes = await query<{ id: string | number }>(
      `SELECT id FROM item_reports WHERE owner_id = $1`,
      [userId]
    );
    for (const r of userReportsRes.rows) {
      await deleteReportCascade(Number(r.id));
    }

    await withTransaction(async (client) => {
      await client.query(
        `UPDATE item_reports r
         SET status = 'OPEN'
         FROM item_claims c
         WHERE c.report_id = r.id
           AND c.claimant_id = $1
           AND c.status = 'ACCEPTED'
           AND r.status = 'CLAIMED'`,
        [userId]
      );

      const commentImgs = await client.query<{ image_path: string | null }>(
        `SELECT image_path FROM report_comments WHERE author_id = $1`,
        [userId]
      );
      for (const row of commentImgs.rows) {
        if (row.image_path) imagesToDelete.push(row.image_path);
      }

      await client.query(`DELETE FROM item_claims WHERE claimant_id = $1`, [
        userId,
      ]);
      await client.query(
        `DELETE FROM app_notifications WHERE recipient_id = $1`,
        [userId]
      );
      await client.query(`DELETE FROM report_comments WHERE author_id = $1`, [
        userId,
      ]);
      await client.query(`DELETE FROM app_users WHERE id = $1`, [userId]);
    });

    await Promise.all(imagesToDelete.map((img) => deleteImage(img)));
  } catch (err) {
    errorMsg =
      err instanceof Error ? err.message : "Gagal menghapus pengguna.";
  }

  revalidatePath("/");
  revalidatePath("/reports");
  revalidatePath("/admin");

  if (errorMsg) {
    redirect(`/admin?error=${encodeURIComponent(errorMsg)}#pengguna`);
  }
  redirect(
    `/admin?success=${encodeURIComponent("Pengguna berhasil dihapus.")}#pengguna`
  );
}

export async function adminDeleteReportAction(reportId: number): Promise<void> {
  await requireAdmin();
  try {
    await deleteReportCascade(reportId);
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Gagal menghapus laporan.";
    redirect(`/admin?error=${encodeURIComponent(msg)}#laporan`);
  }

  revalidatePath("/");
  revalidatePath("/reports");
  revalidatePath("/admin");
  redirect(
    `/admin?success=${encodeURIComponent("Laporan dan klaim terkait berhasil dihapus.")}#laporan`
  );
}
