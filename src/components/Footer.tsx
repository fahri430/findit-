import Link from "next/link";

interface FooterProps {
  tagline: string;
  copyright?: string;
}

export function Footer({ tagline, copyright }: FooterProps) {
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
