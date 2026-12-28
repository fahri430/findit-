export const STUDY_PROGRAMS = [
  "Komunikasi Digital dan Media",
  "Ekowisata",
  "Teknologi Rekayasa Perangkat Lunak",
  "Teknologi Rekayasa Komputer",
  "Supervisor Jaminan Mutu Pangan",
  "Manajemen Industri Jasa Makanan dan Gizi",
  "Pemuliaan Tanaman dan Teknologi Benih",
  "Teknologi dan Manajemen Pembenihan Ikan",
  "Teknologi dan Manajemen Ternak",
  "Manajemen Agribisnis",
  "Manajemen Industri",
  "Analisis Kimia",
  "Teknik dan Manajemen Lingkungan",
  "Akuntansi",
  "Paramedik Veteriner",
  "Teknologi dan Manajemen Produksi Perkebunan",
  "Teknologi Produksi dan Pengembangan Masyarakat Pertanian",
] as const;

export type ReportType = "LOST" | "FOUND";
export type ReportStatus = "OPEN" | "CLAIMED" | "RETURNED";
export type ClaimStatus = "PENDING" | "ACCEPTED" | "REJECTED";
export type UserRole = "USER" | "ADMIN";
export type ItemCategory =
  | "ELECTRONICS"
  | "ID_CARDS"
  | "KEYS"
  | "BAGS"
  | "CLOTHING"
  | "BOOKS"
  | "ACCESSORIES"
  | "OTHER";

export const ITEM_CATEGORIES: { value: ItemCategory; label: string }[] = [
  { value: "ELECTRONICS", label: "Elektronik" },
  { value: "ID_CARDS", label: "Kartu identitas" },
  { value: "KEYS", label: "Kunci" },
  { value: "BAGS", label: "Tas" },
  { value: "CLOTHING", label: "Pakaian" },
  { value: "BOOKS", label: "Buku" },
  { value: "ACCESSORIES", label: "Aksesori" },
  { value: "OTHER", label: "Lainnya" },
];

export const CATEGORY_LABEL_MAP: Record<ItemCategory, string> = {
  ELECTRONICS: "Elektronik",
  ID_CARDS: "Kartu identitas",
  KEYS: "Kunci",
  BAGS: "Tas",
  CLOTHING: "Pakaian",
  BOOKS: "Buku",
  ACCESSORIES: "Aksesori",
  OTHER: "Lainnya",
};

export function categoryIcon(category: ItemCategory): string {
  switch (category) {
    case "ELECTRONICS":
      return "⌁";
    case "ID_CARDS":
      return "▤";
    case "KEYS":
      return "⌘";
    case "BAGS":
      return "▱";
    default:
      return "✳";
  }
}

export function categoryLabel(category: ItemCategory): string {
  return CATEGORY_LABEL_MAP[category] ?? "Lainnya";
}

export function reportStatusLabel(status: ReportStatus, compact = false): string {
  if (status === "OPEN") return "● Terbuka";
  if (status === "CLAIMED") return "● Diklaim";
  return compact ? "● Selesai" : "● Dikembalikan";
}

export function adminStatusLabel(status: ReportStatus): string {
  if (status === "OPEN") return "Terbuka";
  if (status === "CLAIMED") return "Diklaim";
  return "Dikembalikan";
}

export function abbreviate(text: string, maxLength = 100): string {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, Math.max(0, maxLength - 3)).trimEnd() + "...";
}

const MONTHS_SHORT = [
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

export function formatDateTime(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const day = String(date.getDate()).padStart(2, "0");
  const month = MONTHS_SHORT[date.getMonth()];
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${day} ${month} ${year}, ${hours}:${minutes}`;
}

export function formatDateOnly(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const day = String(date.getDate()).padStart(2, "0");
  const month = MONTHS_SHORT[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatDateTimeInput(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
