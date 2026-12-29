import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

interface FooterProps {
  tagline: string;
  copyright?: string;
}

export async function Footer({ tagline, copyright }: FooterProps) {
  if (await getCurrentUser()) return null;

  return (
    <footer className="site-footer">
      <Link className="brand footer-brand" href="/">
        <span>
          findit<span className="brand-dot">.</span>
        </span>
      </Link>
      <span>{tagline}</span>
      {copyright ? <span>{copyright}</span> : null}
    </footer>
  );
}
