import type { ReactNode } from "react";
import type { Icon } from "@/lib/icons";
import "@/styles/support-desk.css";

type SectionLink = { id: string; label: string };

export function SupportHeader({ eyebrow, edition, title, detail, navLabel, links }: {
  eyebrow: string;
  edition: string;
  title: string;
  detail: string;
  navLabel: string;
  links: SectionLink[];
}) {
  return (
    <header className="support-lead">
      <div className="support-title">
        <div>
          <div className="atlas-kicker">
            <span className="atlas-index">{eyebrow}</span>
            <span>{edition}</span>
          </div>
          <h1>{title}</h1>
          <p>{detail}</p>
        </div>
        <svg className="support-reticle" viewBox="0 0 202 108" fill="none" stroke="currentColor" aria-hidden="true">
          <path d="M1 54h200M101 1v106M26 50v8m150-8v8" />
          <circle cx="101" cy="54" r="44" />
          <circle cx="101" cy="54" r="35" strokeDasharray="1 4.5" strokeWidth="5" />
          <ellipse cx="101" cy="54" rx="89" ry="23" transform="rotate(-17 101 54)" />
          <g className="support-needle">
            <path d="M28 54h31m84 0h31" />
            <circle cx="145" cy="54" r="3" fill="currentColor" />
            <circle cx="101" cy="54" r="20" fill="var(--nm-bg)" />
            <path d="M101 34a20 20 0 0 0 0 40a11 20 0 0 1 0-40Z" fill="currentColor" />
          </g>
        </svg>
      </div>
      <nav className="support-index" aria-label={navLabel}>
        {links.map(({ id, label }, index) => (
          <a key={id} href={`#${id}`}>
            <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}

export function SupportSection({ id, title, icon: SectionIcon, children }: {
  id: string;
  title: string;
  icon: Icon;
  children: ReactNode;
}) {
  return (
    <section className="support-section" aria-labelledby={id}>
      <h2 id={id} tabIndex={-1}>
        <SectionIcon size={22} aria-hidden="true" />
        {title}
      </h2>
      {children}
    </section>
  );
}
