import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { UserRole } from "./constants";
import { query } from "./db";

export const SESSION_COOKIE_NAME = "findit_session";

export interface AuthUser {
  id: number;
  fullName: string;
  nim: string | null;
  studyProgram: string | null;
  email: string;
  role: UserRole;
  createdAt: Date;
}

interface UserRow {
  id: string | number;
  full_name: string;
  nim: string | null;
  study_program: string | null;
  email: string;
  password: string;
  role: string;
  created_at: Date;
}

function getSecretKey(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "findit-dev-secret-change-in-production-min-32-chars";
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

function mapUser(row: UserRow): AuthUser {
  return {
    id: Number(row.id),
    fullName: row.full_name,
    nim: row.nim,
    studyProgram: row.study_program,
    email: row.email,
    role: row.role === "ADMIN" ? "ADMIN" : "USER",
    createdAt: new Date(row.created_at),
  };
}

export async function createSession(userId: number): Promise<void> {
  const token = await new SignJWT({ sub: String(userId) })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export const getCurrentUser = cache(async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    const userId = Number(payload.sub);
    if (!Number.isInteger(userId) || userId <= 0) return null;

    const result = await query<UserRow>(
      `SELECT id, full_name, nim, study_program, email, password, role, created_at
       FROM app_users
       WHERE id = $1`,
      [userId]
    );
    if (result.rows.length === 0) return null;
    return mapUser(result.rows[0]);
  } catch {
    return null;
  }
});

export async function requireUser(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    redirect("/");
  }
  return user;
}

export async function authenticateUser(
  identifier: string,
  password: string
): Promise<AuthUser | null> {
  const trimmed = identifier.trim();
  if (!trimmed || !password) return null;

  let userRow: UserRow | undefined;

  if (trimmed.toLowerCase() === "admin") {
    const admins = await query<UserRow>(
      `SELECT id, full_name, nim, study_program, email, password, role, created_at
       FROM app_users
       WHERE role = 'ADMIN'
       ORDER BY created_at ASC`
    );
    if (admins.rows.length !== 1) {
      return null;
    }
    userRow = admins.rows[0];
  } else {
    const result = await query<UserRow>(
      `SELECT id, full_name, nim, study_program, email, password, role, created_at
       FROM app_users
       WHERE LOWER(email) = LOWER($1)`,
      [trimmed]
    );
    userRow = result.rows[0];
  }

  if (!userRow) return null;
  const ok = await verifyPassword(password, userRow.password);
  if (!ok) return null;
  return mapUser(userRow);
}
