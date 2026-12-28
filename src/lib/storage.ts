import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "crypto";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const DEFAULT_BUCKET = "findit-uploads";

function getSupabaseClient(): { client: SupabaseClient; bucket: string } {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Konfigurasi Supabase Storage (SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY) belum diatur."
    );
  }
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || DEFAULT_BUCKET;
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return { client, bucket };
}

function detectImageExtension(
  buffer: Uint8Array,
  mimeType: string
): { ext: string; contentType: string } | null {
  const normalizedMime = mimeType.toLowerCase();

  // JPEG: FF D8 FF
  const isJpeg =
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const isPng =
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  // GIF: GIF87a / GIF89a
  const isGif =
    buffer.length >= 6 &&
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38;

  if (normalizedMime === "image/jpeg" && isJpeg) {
    return { ext: ".jpg", contentType: "image/jpeg" };
  }
  if (normalizedMime === "image/png" && isPng) {
    return { ext: ".png", contentType: "image/png" };
  }
  if (normalizedMime === "image/gif" && isGif) {
    return { ext: ".gif", contentType: "image/gif" };
  }
  return null;
}

async function ensurePublicBucket(
  client: SupabaseClient,
  bucket: string
): Promise<void> {
  const { error } = await client.storage.getBucket(bucket);
  if (error) {
    const { error: createError } = await client.storage.createBucket(bucket, {
      public: true,
    });
    if (createError && !createError.message.toLowerCase().includes("already")) {
      throw new Error("Bucket Supabase Storage tidak dapat disiapkan.");
    }
  }
}

export async function storeImage(
  file: File | null | undefined
): Promise<string | null> {
  if (!file || file.size === 0) {
    return null;
  }
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("Ukuran gambar maksimal 5 MB.");
  }

  const allowedTypes = ["image/jpeg", "image/png", "image/gif"];
  const mime = (file.type || "").toLowerCase();
  if (!allowedTypes.includes(mime)) {
    throw new Error("Format gambar harus JPG, PNG, atau GIF.");
  }

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  const detected = detectImageExtension(bytes, mime);
  if (!detected) {
    throw new Error("File yang diunggah bukan gambar yang valid.");
  }

  const { client, bucket } = getSupabaseClient();
  await ensurePublicBucket(client, bucket);

  const objectName = `${randomUUID()}${detected.ext}`;
  const { error: uploadError } = await client.storage
    .from(bucket)
    .upload(objectName, bytes, {
      contentType: detected.contentType,
      upsert: false,
    });

  if (uploadError) {
    throw new Error("Gambar tidak dapat disimpan ke Supabase Storage.");
  }

  const { data } = client.storage.from(bucket).getPublicUrl(objectName);
  return data.publicUrl;
}

export async function deleteImage(
  imagePath: string | null | undefined
): Promise<void> {
  if (!imagePath || !imagePath.startsWith("http")) {
    return;
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return;

  const bucket = process.env.SUPABASE_STORAGE_BUCKET || DEFAULT_BUCKET;
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = imagePath.indexOf(marker);
  if (idx === -1) return;

  const objectName = decodeURIComponent(imagePath.slice(idx + marker.length));
  if (!objectName) return;

  try {
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    await client.storage.from(bucket).remove([objectName]);
  } catch {
    // Ignore storage cleanup errors when deleting records
  }
}
