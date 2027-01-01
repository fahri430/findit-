import {
  ClaimStatus,
  ItemCategory,
  ReportStatus,
  ReportType,
  UserRole,
} from "./constants";
import { unstable_cache } from "next/cache";
import { query, withTransaction } from "./db";
import { deleteImage } from "./storage";

export interface LocationItem {
  id: number;
  name: string;
}

export interface ReportSummary {
  id: number;
  title: string;
  description: string;
  imagePath: string | null;
  type: ReportType;
  category: ItemCategory;
  status: ReportStatus;
  locationId: number;
  locationName: string;
  ownerId: number;
  ownerName: string;
  ownerNim: string | null;
  ownerStudyProgram: string | null;
  occurredAt: Date;
  createdAt: Date;
}

export interface CommentItem {
  id: number;
  reportId: number;
  authorId: number;
  authorName: string;
  message: string | null;
  imagePath: string | null;
  createdAt: Date;
}

export interface UserCommentItem {
  id: number;
  reportId: number;
  reportTitle: string;
  message: string | null;
  imagePath: string | null;
  createdAt: Date;
}

export interface ClaimItem {
  id: number;
  reportId: number;
  reportTitle: string;
  reportStatus: ReportStatus;
  reportOwnerId: number;
  reportOwnerName: string;
  claimantId: number;
  claimantName: string;
  message: string;
  status: ClaimStatus;
  createdAt: Date;
}

export interface NotificationItem {
  id: number;
  reportId: number;
  message: string;
  read: boolean;
  createdAt: Date;
}

export interface AdminUserItem {
  id: number;
  fullName: string;
  email: string;
  nim: string | null;
  studyProgram: string | null;
  role: UserRole;
  createdAt: Date;
}

interface ReportRow {
  id: string | number;
  title: string;
  description: string;
  image_path: string | null;
  type: string;
  category: string;
  status: string;
  location_id: string | number;
  location_name: string;
  owner_id: string | number;
  owner_name: string;
  owner_nim: string | null;
  owner_study_program: string | null;
  occurred_at: Date;
  created_at: Date;
}

function mapReport(row: ReportRow): ReportSummary {
  return {
    id: Number(row.id),
    title: row.title,
    description: row.description,
    imagePath: row.image_path,
    type: row.type === "FOUND" ? "FOUND" : "LOST",
    category: row.category as ItemCategory,
    status: row.status as ReportStatus,
    locationId: Number(row.location_id),
    locationName: row.location_name,
    ownerId: Number(row.owner_id),
    ownerName: row.owner_name,
    ownerNim: row.owner_nim,
    ownerStudyProgram: row.owner_study_program,
    occurredAt: new Date(row.occurred_at),
    createdAt: new Date(row.created_at),
  };
}

const REPORT_SELECT = `
  SELECT r.id, r.title, r.description, r.image_path, r.type, r.category, r.status,
         r.location_id, l.name AS location_name,
         r.owner_id, u.full_name AS owner_name, u.nim AS owner_nim, u.study_program AS owner_study_program,
         r.occurred_at, r.created_at
  FROM item_reports r
  JOIN campus_locations l ON l.id = r.location_id
  JOIN app_users u ON u.id = r.owner_id
`;

const getCachedLatestReports = unstable_cache(async (): Promise<ReportSummary[]> => {
  const res = await query<ReportRow>(
    `${REPORT_SELECT} ORDER BY r.created_at DESC LIMIT 11`
  );
  return res.rows.map(mapReport);
}, ["latest-reports"], { revalidate: 15 });

export async function getLatestReports(): Promise<ReportSummary[]> {
  return getCachedLatestReports();
}

export async function getHomeStats(): Promise<{
  lostCount: number;
  foundCount: number;
  returnedCount: number;
  latestReports: ReportSummary[];
}> {
  const [countsResult, latestResult] = await Promise.all([
    query<{ lost: string; found: string; returned: string }>(
      `SELECT COUNT(*) FILTER (WHERE type = 'LOST')::text AS lost,
              COUNT(*) FILTER (WHERE type = 'FOUND')::text AS found,
              COUNT(*) FILTER (WHERE status = 'RETURNED')::text AS returned
       FROM item_reports`
    ),
    query<ReportRow>(`${REPORT_SELECT} ORDER BY r.created_at DESC LIMIT 10`),
  ]);

  return {
    lostCount: Number(countsResult.rows[0]?.lost ?? 0),
    foundCount: Number(countsResult.rows[0]?.found ?? 0),
    returnedCount: Number(countsResult.rows[0]?.returned ?? 0),
    latestReports: latestResult.rows.map(mapReport),
  };
}

const getCachedLocations = unstable_cache(async (): Promise<LocationItem[]> => {
  const res = await query<{ id: string | number; name: string }>(
    `SELECT id, name FROM campus_locations ORDER BY name ASC`
  );
  return res.rows.map((r) => ({ id: Number(r.id), name: r.name }));
}, ["campus-locations"], { revalidate: 3600 });

export async function getLocations(): Promise<LocationItem[]> {
  return getCachedLocations();
}

export async function searchReports(
  searchQuery?: string,
  type?: ReportType | "",
  category?: ItemCategory | "",
  locationId?: number,
  date?: string,
  sort?: "latest" | "oldest" | "",
  limit = 11,
  offset = 0
): Promise<ReportSummary[]> {
  const q = searchQuery?.trim() || "";
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (type === "LOST" || type === "FOUND") {
    params.push(type);
    conditions.push(`r.type = $${params.length}`);
  }
  if (category) {
    params.push(category);
    conditions.push(`r.category = $${params.length}`);
  }
  if (locationId && Number.isInteger(locationId) && locationId > 0) {
    params.push(locationId);
    conditions.push(`r.location_id = $${params.length}`);
  }
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    params.push(date);
    conditions.push(`r.occurred_at::date = $${params.length}::date`);
  }
  if (q) {
    params.push(`%${q.toLowerCase()}%`);
    const p = `$${params.length}`;
    conditions.push(
      `(LOWER(r.title) LIKE ${p} OR LOWER(r.description) LIKE ${p} OR LOWER(l.name) LIKE ${p})`
    );
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const orderBy = sort === "oldest"
    ? " ORDER BY r.created_at ASC"
    : sort === "latest"
      ? " ORDER BY r.created_at DESC"
      : "";
  params.push(Math.max(1, Math.min(100, Math.trunc(limit))));
  const limitParameter = `$${params.length}`;
  params.push(Math.max(0, Math.trunc(offset)));
  const offsetParameter = `$${params.length}`;
  const res = await query<ReportRow>(
    `${REPORT_SELECT} ${where}${orderBy} LIMIT ${limitParameter} OFFSET ${offsetParameter}`,
    params
  );
  return res.rows.map(mapReport);
}

const getCachedExploreStats = unstable_cache(async (): Promise<{
  lostCount: number;
  foundCount: number;
  returnedCount: number;
}> => {
  const res = await query<{ lost: string; found: string; returned: string }>(
    `SELECT COUNT(*) FILTER (WHERE type = 'LOST')::text AS lost,
            COUNT(*) FILTER (WHERE type = 'FOUND')::text AS found,
            COUNT(*) FILTER (WHERE status = 'RETURNED')::text AS returned
     FROM item_reports`
  );
  return {
    lostCount: Number(res.rows[0]?.lost ?? 0),
    foundCount: Number(res.rows[0]?.found ?? 0),
    returnedCount: Number(res.rows[0]?.returned ?? 0),
  };
}, ["explore-stats"], { revalidate: 20 });

export async function getExploreStats(): Promise<{
  lostCount: number;
  foundCount: number;
  returnedCount: number;
}> {
  return getCachedExploreStats();
}

export async function getMyReports(userId: number): Promise<ReportSummary[]> {
  const res = await query<ReportRow>(
    `${REPORT_SELECT} WHERE r.owner_id = $1 ORDER BY r.created_at DESC`,
    [userId]
  );
  return res.rows.map(mapReport);
}

export async function getSavedReportIds(
  userId: number,
  reportIds: number[]
): Promise<Set<number>> {
  if (reportIds.length === 0) return new Set();
  const res = await query<{ report_id: string | number }>(
    `SELECT report_id FROM saved_reports
     WHERE user_id = $1 AND report_id = ANY($2::bigint[])`,
    [userId, reportIds]
  );
  return new Set(res.rows.map((row) => Number(row.report_id)));
}

export async function getSavedReports(userId: number): Promise<ReportSummary[]> {
  const res = await query<ReportRow>(
    `${REPORT_SELECT}
     JOIN saved_reports s ON s.report_id = r.id
     WHERE s.user_id = $1
     ORDER BY s.saved_at DESC
     LIMIT 20`,
    [userId]
  );
  return res.rows.map(mapReport);
}

export async function getUserComments(userId: number): Promise<UserCommentItem[]> {
  const res = await query<{
    id: string | number;
    report_id: string | number;
    report_title: string;
    message: string | null;
    image_path: string | null;
    created_at: Date;
  }>(
    `SELECT c.id, c.report_id, r.title AS report_title, c.message,
            c.image_path, c.created_at
     FROM report_comments c
     JOIN item_reports r ON r.id = c.report_id
     WHERE c.author_id = $1
     ORDER BY c.created_at DESC
     LIMIT 20`,
    [userId]
  );
  return res.rows.map((row) => ({
    id: Number(row.id),
    reportId: Number(row.report_id),
    reportTitle: row.report_title,
    message: row.message,
    imagePath: row.image_path,
    createdAt: new Date(row.created_at),
  }));
}

export async function getReportById(id: number): Promise<ReportSummary | null> {
  const res = await query<ReportRow>(`${REPORT_SELECT} WHERE r.id = $1`, [id]);
  if (res.rows.length === 0) return null;
  return mapReport(res.rows[0]);
}

export async function getCommentsForReport(
  reportId: number
): Promise<CommentItem[]> {
  const res = await query<{
    id: string | number;
    report_id: string | number;
    author_id: string | number;
    author_name: string;
    message: string | null;
    image_path: string | null;
    created_at: Date;
  }>(
    `SELECT c.id, c.report_id, c.author_id, u.full_name AS author_name,
            c.message, c.image_path, c.created_at
     FROM report_comments c
     JOIN app_users u ON u.id = c.author_id
     WHERE c.report_id = $1
     ORDER BY c.created_at ASC`,
    [reportId]
  );

  return res.rows.map((r) => ({
    id: Number(r.id),
    reportId: Number(r.report_id),
    authorId: Number(r.author_id),
    authorName: r.author_name,
    message: r.message,
    imagePath: r.image_path,
    createdAt: new Date(r.created_at),
  }));
}

export async function getClaimsForReport(reportId: number): Promise<ClaimItem[]> {
  const res = await query<{
    id: string | number;
    report_id: string | number;
    report_title: string;
    report_status: string;
    report_owner_id: string | number;
    report_owner_name: string;
    claimant_id: string | number;
    claimant_name: string;
    message: string;
    status: string;
    created_at: Date;
  }>(
    `SELECT c.id, c.report_id, r.title AS report_title, r.status AS report_status,
            r.owner_id AS report_owner_id, owner.full_name AS report_owner_name,
            c.claimant_id, claimant.full_name AS claimant_name,
            c.message, c.status, c.created_at
     FROM item_claims c
     JOIN item_reports r ON r.id = c.report_id
     JOIN app_users owner ON owner.id = r.owner_id
     JOIN app_users claimant ON claimant.id = c.claimant_id
     WHERE c.report_id = $1
     ORDER BY c.created_at DESC`,
    [reportId]
  );

  return res.rows.map((r) => ({
    id: Number(r.id),
    reportId: Number(r.report_id),
    reportTitle: r.report_title,
    reportStatus: r.report_status as ReportStatus,
    reportOwnerId: Number(r.report_owner_id),
    reportOwnerName: r.report_owner_name,
    claimantId: Number(r.claimant_id),
    claimantName: r.claimant_name,
    message: r.message,
    status: r.status as ClaimStatus,
    createdAt: new Date(r.created_at),
  }));
}

export async function getMyClaims(userId: number): Promise<ClaimItem[]> {
  const res = await query<{
    id: string | number;
    report_id: string | number;
    report_title: string;
    report_status: string;
    report_owner_id: string | number;
    report_owner_name: string;
    claimant_id: string | number;
    claimant_name: string;
    message: string;
    status: string;
    created_at: Date;
  }>(
    `SELECT c.id, c.report_id, r.title AS report_title, r.status AS report_status,
            r.owner_id AS report_owner_id, owner.full_name AS report_owner_name,
            c.claimant_id, claimant.full_name AS claimant_name,
            c.message, c.status, c.created_at
     FROM item_claims c
     JOIN item_reports r ON r.id = c.report_id
     JOIN app_users owner ON owner.id = r.owner_id
     JOIN app_users claimant ON claimant.id = c.claimant_id
     WHERE c.claimant_id = $1
     ORDER BY c.created_at DESC`,
    [userId]
  );

  return res.rows.map((r) => ({
    id: Number(r.id),
    reportId: Number(r.report_id),
    reportTitle: r.report_title,
    reportStatus: r.report_status as ReportStatus,
    reportOwnerId: Number(r.report_owner_id),
    reportOwnerName: r.report_owner_name,
    claimantId: Number(r.claimant_id),
    claimantName: r.claimant_name,
    message: r.message,
    status: r.status as ClaimStatus,
    createdAt: new Date(r.created_at),
  }));
}

export async function getIncomingClaims(userId: number): Promise<ClaimItem[]> {
  const res = await query<{
    id: string | number;
    report_id: string | number;
    report_title: string;
    report_status: string;
    report_owner_id: string | number;
    report_owner_name: string;
    claimant_id: string | number;
    claimant_name: string;
    message: string;
    status: string;
    created_at: Date;
  }>(
    `SELECT c.id, c.report_id, r.title AS report_title, r.status AS report_status,
            r.owner_id AS report_owner_id, owner.full_name AS report_owner_name,
            c.claimant_id, claimant.full_name AS claimant_name,
            c.message, c.status, c.created_at
     FROM item_claims c
     JOIN item_reports r ON r.id = c.report_id
     JOIN app_users owner ON owner.id = r.owner_id
     JOIN app_users claimant ON claimant.id = c.claimant_id
     WHERE r.owner_id = $1
     ORDER BY c.created_at DESC`,
    [userId]
  );

  return res.rows.map((r) => ({
    id: Number(r.id),
    reportId: Number(r.report_id),
    reportTitle: r.report_title,
    reportStatus: r.report_status as ReportStatus,
    reportOwnerId: Number(r.report_owner_id),
    reportOwnerName: r.report_owner_name,
    claimantId: Number(r.claimant_id),
    claimantName: r.claimant_name,
    message: r.message,
    status: r.status as ClaimStatus,
    createdAt: new Date(r.created_at),
  }));
}

export async function getUnreadNotificationCount(userId: number): Promise<number> {
  const res = await query<{ count: string }>(
    `SELECT COUNT(*)::text AS count
     FROM app_notifications
     WHERE recipient_id = $1 AND is_read = FALSE`,
    [userId]
  );
  return Number(res.rows[0]?.count ?? 0);
}

export async function getNotificationsForUser(
  userId: number
): Promise<NotificationItem[]> {
  const res = await query<{
    id: string | number;
    report_id: string | number;
    message: string;
    is_read: boolean;
    created_at: Date;
  }>(
    `SELECT id, report_id, message, is_read, created_at
     FROM app_notifications
     WHERE recipient_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );

  return res.rows.map((r) => ({
    id: Number(r.id),
    reportId: Number(r.report_id),
    message: r.message,
    read: Boolean(r.is_read),
    createdAt: new Date(r.created_at),
  }));
}

const STOP_WORDS = new Set(["barang", "hilang", "temuan", "ditemukan", "saya"]);

function searchableWords(title: string): Set<string> {
  const tokens = title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  return new Set(tokens);
}

export async function notifyPossibleMatches(
  foundReportId: number,
  foundTitle: string,
  foundCategory: ItemCategory,
  finderId: number
): Promise<void> {
  const lostReports = await query<{
    id: string | number;
    title: string;
    owner_id: string | number;
  }>(
    `SELECT id, title, owner_id
     FROM item_reports
     WHERE type = 'LOST' AND status = 'OPEN' AND category = $1 AND owner_id <> $2`,
    [foundCategory, finderId]
  );

  const foundWords = searchableWords(foundTitle);
  if (foundWords.size === 0) return;

  const recipientIds = new Set<number>();
  for (const lost of lostReports.rows) {
    const lostWords = searchableWords(lost.title);
    for (const word of lostWords) {
      if (foundWords.has(word)) {
        recipientIds.add(Number(lost.owner_id));
        break;
      }
    }
  }

  for (const recipientId of recipientIds) {
    await query(
      `INSERT INTO app_notifications (recipient_id, report_id, message, created_at, is_read)
       VALUES ($1, $2, $3, NOW(), FALSE)`,
      [
        recipientId,
        foundReportId,
        `Ada laporan temuan yang mungkin cocok dengan barang hilangmu: ${foundTitle}`,
      ]
    );
  }
}

export async function deleteReportCascade(reportId: number): Promise<void> {
  const imagesToDelete: string[] = [];

  await withTransaction(async (client) => {
    const reportRes = await client.query<{ image_path: string | null }>(
      `SELECT image_path FROM item_reports WHERE id = $1`,
      [reportId]
    );
    if (reportRes.rows.length === 0) {
      throw new Error("Laporan tidak ditemukan.");
    }
    if (reportRes.rows[0].image_path) {
      imagesToDelete.push(reportRes.rows[0].image_path);
    }

    const commentRes = await client.query<{ image_path: string | null }>(
      `SELECT image_path FROM report_comments WHERE report_id = $1`,
      [reportId]
    );
    for (const row of commentRes.rows) {
      if (row.image_path) imagesToDelete.push(row.image_path);
    }

    await client.query(`DELETE FROM app_notifications WHERE report_id = $1`, [
      reportId,
    ]);
    await client.query(`DELETE FROM report_comments WHERE report_id = $1`, [
      reportId,
    ]);
    await client.query(`DELETE FROM item_claims WHERE report_id = $1`, [
      reportId,
    ]);
    await client.query(`DELETE FROM item_reports WHERE id = $1`, [reportId]);
  });

  await Promise.all(imagesToDelete.map((img) => deleteImage(img)));
}

export async function getAdminDashboardData() {
  const [usersRes, reportsRes, pendingClaimsRes] = await Promise.all([
    query<{
      id: string | number;
      full_name: string;
      email: string;
      nim: string | null;
      study_program: string | null;
      role: string;
      created_at: Date;
    }>(
      `SELECT id, full_name, email, nim, study_program, role, created_at
       FROM app_users
       ORDER BY created_at DESC`
    ),
    query<ReportRow>(`${REPORT_SELECT} ORDER BY r.created_at DESC`),
    query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM item_claims WHERE status = 'PENDING'`
    ),
  ]);

  const users: AdminUserItem[] = usersRes.rows.map((u) => ({
    id: Number(u.id),
    fullName: u.full_name,
    email: u.email,
    nim: u.nim,
    studyProgram: u.study_program,
    role: u.role === "ADMIN" ? "ADMIN" : "USER",
    createdAt: new Date(u.created_at),
  }));

  const reports = reportsRes.rows.map(mapReport);

  const MONTHS = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  const now = new Date();

  const dailyLabels: string[] = [];
  const dailyCounts: number[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now);
    d.setDate(now.getDate() - offset);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    const label = `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]}`;
    dailyLabels.push(label);
    dailyCounts.push(
      reports.filter((r) => {
        const rd = r.createdAt;
        return `${rd.getFullYear()}-${rd.getMonth()}-${rd.getDate()}` === key;
      }).length
    );
  }

  const monthLabels: string[] = [];
  const monthCounts: number[] = [];
  for (let offset = 11; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const label = `${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(-2)}`;
    monthLabels.push(label);
    monthCounts.push(
      reports.filter((r) => {
        const rd = r.createdAt;
        return `${rd.getFullYear()}-${rd.getMonth()}` === key;
      }).length
    );
  }

  const currentYear = now.getFullYear();
  const yearLabels: string[] = [];
  const yearCounts: number[] = [];
  for (let y = currentYear - 4; y <= currentYear; y++) {
    yearLabels.push(String(y));
    yearCounts.push(
      reports.filter((r) => r.createdAt.getFullYear() === y).length
    );
  }

  return {
    users,
    reports,
    userCount: users.length,
    reportCount: reports.length,
    pendingClaimCount: Number(pendingClaimsRes.rows[0]?.count ?? 0),
    chartData: {
      daily: { labels: dailyLabels, values: dailyCounts },
      monthly: { labels: monthLabels, values: monthCounts },
      yearly: { labels: yearLabels, values: yearCounts },
    },
  };
}

export async function getAdminUserById(
  userId: number
): Promise<AdminUserItem | null> {
  const res = await query<{
    id: string | number;
    full_name: string;
    email: string;
    nim: string | null;
    study_program: string | null;
    role: string;
    created_at: Date;
  }>(
    `SELECT id, full_name, email, nim, study_program, role, created_at
     FROM app_users WHERE id = $1`,
    [userId]
  );
  if (res.rows.length === 0) return null;
  const u = res.rows[0];
  return {
    id: Number(u.id),
    fullName: u.full_name,
    email: u.email,
    nim: u.nim,
    studyProgram: u.study_program,
    role: u.role === "ADMIN" ? "ADMIN" : "USER",
    createdAt: new Date(u.created_at),
  };
}
