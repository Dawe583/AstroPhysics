import { Scene } from "@/components/space/Scene";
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
        <Scene />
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
