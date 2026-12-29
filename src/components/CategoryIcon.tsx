import { ItemCategory, categoryLabel } from "@/lib/constants";

export function CategoryIcon({ category }: { category: ItemCategory }) {
  return (
    <span className="home-category-icon" role="img" aria-label={categoryLabel(category)}>
      <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {category === "ELECTRONICS" ? <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 6h6M10 18h4" /></> : null}
        {category === "ID_CARDS" ? <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="8" cy="11" r="2" /><path d="M5 16a3 3 0 0 1 6 0m3-5h4m-4 3h4" /></> : null}
        {category === "KEYS" ? <><circle cx="8" cy="9" r="4" /><path d="m11 12 8 8m-3-3 2-2m-5-1 2-2" /></> : null}
        {category === "BAGS" ? <><path d="M4 9h16l1 11H3L4 9z" /><path d="M8 9V7a4 4 0 0 1 8 0v2" /></> : null}
        {category === "CLOTHING" ? <><path d="m8 4 4 2 4-2 5 4-3 4-2-2v10H8V10l-2 2-3-4 5-4z" /></> : null}
        {category === "BOOKS" ? <><path d="M12 7c-2-2-5-2-8-1v13c3-1 6-1 8 1 2-2 5-2 8-1V6c-3-1-6-1-8 1z" /><path d="M12 7v13" /></> : null}
        {category === "ACCESSORIES" ? <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /><path d="M12 2v2m0 16v2" /></> : null}
        {category === "OTHER" ? <><path d="m12 3 8 4v10l-8 4-8-4V7l8-4z" /><path d="m4 7 8 4 8-4m-8 4v10" /></> : null}
      </svg>
    </span>
  );
}
