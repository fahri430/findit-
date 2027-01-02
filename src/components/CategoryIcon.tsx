import type { ItemCategory } from "@/lib/constants";

interface CategoryIconProps {
  category: ItemCategory;
  className?: string;
}

export function CategoryIcon({ category, className }: CategoryIconProps) {
  const shared = {
    className,
    viewBox: "0 0 48 48",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (category) {
    case "ELECTRONICS":
      return <svg {...shared}><rect x="12" y="5" width="24" height="38" rx="4" /><path d="M19 10h10M21 37h6" /></svg>;
    case "ID_CARDS":
      return <svg {...shared}><rect x="5" y="10" width="38" height="28" rx="4" /><circle cx="15" cy="21" r="4" /><path d="M9 31c1.5-4 10.5-4 12 0m5-9h10m-10 7h10" /></svg>;
    case "KEYS":
      return <svg {...shared}><circle cx="16" cy="18" r="9" /><circle cx="16" cy="18" r="2.5" /><path d="m22 24 15 15m-7-7 4-4m-9-1 4-4" /></svg>;
    case "BAGS":
      return <svg {...shared}><path d="M8 17h32l3 25H5z" /><path d="M16 17v-4a8 8 0 0 1 16 0v4" /><path d="M5 25h38" /></svg>;
    case "CLOTHING":
      return <svg {...shared}><path d="m17 8 7 4 7-4 12 7-5 9-5-3v20H15V21l-5 3-5-9z" /><path d="M18 9c0 5 12 5 12 0" /></svg>;
    case "BOOKS":
      return <svg {...shared}><path d="M24 13c-5-6-13-5-18-3v29c6-2 13-2 18 3 5-5 12-5 18-3V10c-5-2-13-3-18 3Z" /><path d="M24 13v29m-12-23c3-.7 6-.5 9 .5m-9 6c3-.7 6-.5 9 .5m15-7c-3-.7-6-.5-9 .5m9 6c-3-.7-6-.5-9 .5" /></svg>;
    case "ACCESSORIES":
      return <svg {...shared}><path d="M16 9h16v30H16z" /><path d="M16 15H9v18h7m16-18h7v18h-7" /><circle cx="24" cy="24" r="4" /></svg>;
    case "OTHER":
    default:
      return <svg {...shared}><path d="m24 4 18 10v20L24 44 6 34V14z" /><path d="m6 14 18 10 18-10M24 24v20m-9-35 18 10v10" /></svg>;
  }
}
